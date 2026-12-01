import { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80";

function AcademyList({ refreshTrigger }) {
  const [academies, setAcademies] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [sportFilter, setSportFilter] = useState("");
  const [stats, setStats] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastFetch, setLastFetch] = useState(null);

  useEffect(() => {
    let ignore = false;

    const fetchAcademies = async () => {
      try {
        const [academyRes, statsRes] = await Promise.all([
          api.get("/academies", {
            params: {
              q: search,
              sport: sportFilter,
              sortBy,
              order,
              page,
              limit,
            },
          }),
          api.get("/academies/stats"),
        ]);

        if (ignore) return;

        setAcademies(academyRes.data.data);
        setPages(academyRes.data.pages);
        setTotal(academyRes.data.total);
        setStats(statsRes.data);
        setLastFetch({ time: Date.now(), count: academyRes.data.data.length });
        setError("");
        setIsLoading(false);
        console.debug("Fetched academies:", academyRes.data.data);
      } catch (err) {
        if (ignore) return;

        setError(err.response?.data?.error || "Unable to load academies.");
        setIsLoading(false);
      }
    };

    fetchAcademies();

    return () => {
      ignore = true;
    };
  }, [search, sortBy, order, sportFilter, page, limit, refreshTrigger]);

  const deleteAcademy = async (id) => {
    try {
      await api.delete(`/academies/${id}`);
      setAcademies((current) => current.filter((academy) => academy._id !== id));
    } catch (err) {
      console.error(err);
      setError("Error deleting academy.");
    }
  };

  const sportList = ["All", ...new Set(stats.map((item) => item.sport))];

  return (
    <section className="section-card py-4 mb-5">
      <div className="px-3 px-md-4">
        {lastFetch && (
          <div className="mb-3 text-muted small">Last fetch: {new Date(lastFetch.time).toLocaleTimeString()} — {lastFetch.count} academies</div>
        )}
        <div className="d-flex flex-column flex-md-row align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h2 className="mb-2">Sports Connect</h2>
            <p className="text-muted mb-0">
              Search academies and review details for all sports.
            </p>
          </div>

          <div className="row gx-3 gy-3 text-center text-md-end stats-preview">
            <div className="col-12 col-sm">
              <div className="stats-card p-3 h-100">
                <h5>Total Academies</h5>
                <h2>{total}</h2>
              </div>
            </div>
            {stats.slice(0, 2).map((item) => (
              <div className="col-12 col-sm" key={item.sport}>
                <div className="stats-card p-3 h-100">
                  <h5>{item.sport}</h5>
                  <h2>{item.count}</h2>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="d-flex flex-column flex-lg-row gap-3 align-items-stretch mb-4">
          <div className="d-flex align-items-center gap-2 flex-grow-1">
            <input
              type="text"
              className="form-control form-control-lg shadow-sm flex-grow-1"
              placeholder="Search by name, sport, age group, or location"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />

            <button
              type="button"
              className="btn btn-outline-secondary clear-search"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              Clear
            </button>
          </div>

          <div className="sort-controls d-flex gap-2 flex-wrap">
            <select className="form-select" value={sortBy} onChange={(e) => {
              setPage(1);
              setSortBy(e.target.value);
            }}>
              <option value="createdAt">Newest</option>
              <option value="academyName">Academy name</option>
              <option value="fees">Fees</option>
              <option value="sport">Sport</option>
            </select>
            <select className="form-select" value={order} onChange={(e) => {
              setPage(1);
              setOrder(e.target.value);
            }}>
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {search && !isLoading && academies.length === 0 && (
          <div className="no-results-badge mt-2">
            No results for "{search}"
          </div>
        )}

        <div className="filter-chip-row mb-4">
          {sportList.map((sport) => (
            <button
              type="button"
              key={sport}
              className={`filter-chip ${sportFilter === sport || (sport === "All" && !sportFilter) ? "active" : ""}`}
              onClick={() => {
                setPage(1);
                setSportFilter(sport === "All" ? "" : sport);
              }}
            >
              {sport}
            </button>
          ))}
        </div>

        {error && (
          <div className="empty-state p-4 text-center mb-4 text-danger">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="empty-state p-4 text-center">
            <p className="mb-0">Loading academies...</p>
          </div>
        ) : academies.length === 0 ? (
          <div className="empty-state p-4 text-center">
            <p className="mb-0">No academies found. Try another search or add a new listing.</p>
          </div>
        ) : (
          <>
            <div className="row gx-4 gy-4">
              {academies.map((academy) => (
                <div key={academy._id} className="col-xl-4 col-lg-6">
                  <Link to={`/academies/${academy._id}`} className="text-decoration-none text-reset">
                    <div className="card academy-card h-100 shadow-sm">
                      <img
                        src={academy.image || DEFAULT_IMAGE}
                        alt={academy.academyName}
                        className="card-img-top"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = DEFAULT_IMAGE;
                        }}
                      />
                      <div className="card-body d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-3 gap-2">
                          <h3 className="card-title mb-0">{academy.academyName}</h3>
                          <span className="pill-tag">{academy.sport}</span>
                        </div>
                        <p className="mb-2 text-muted text-sm">
                          <strong>Fees:</strong> ₹{academy.fees} • <strong>Age:</strong> {academy.ageGroup}
                        </p>
                        <p className="mb-3 text-muted text-truncate">{academy.address}</p>
                        <div className="mt-auto">
                          <p className="mb-3 text-secondary">
                            <strong>Contact:</strong> {academy.contact}
                          </p>
                          <button
                            className="btn btn-outline-danger btn-sm w-100"
                            onClick={(e) => {
                              e.preventDefault();
                              deleteAcademy(academy._id);
                            }}
                          >
                            Delete academy
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {pages > 1 && (
              <nav aria-label="Academy pagination" className="mt-4 text-center">
                <ul className="pagination justify-content-center flex-wrap">
                  <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>
                      Previous
                    </button>
                  </li>

                  {Array.from({ length: pages }, (_, idx) => idx + 1).map((pageNumber) => (
                    <li key={pageNumber} className={`page-item ${pageNumber === page ? "active" : ""}`}>
                      <button className="page-link" onClick={() => setPage(pageNumber)}>
                        {pageNumber}
                      </button>
                    </li>
                  ))}

                  <li className={`page-item ${page === pages ? "disabled" : ""}`}>
                    <button className="page-link" onClick={() => setPage((prev) => Math.min(prev + 1, pages))}>
                      Next
                    </button>
                  </li>
                </ul>
                <div className="small text-muted">
                  Page {page} of {pages} · {total} academies total
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default AcademyList;
