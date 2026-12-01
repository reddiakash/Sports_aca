import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80";

export default function AcademyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [academy, setAcademy] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(null);
  const [status, setStatus] = useState({ message: "", type: "" });

  useEffect(() => {
    const fetchAcademy = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/academies/${id}`);
        setAcademy(res.data);
        setFormData({
          academyName: res.data.academyName || "",
          sport: res.data.sport || "",
          fees: res.data.fees || 0,
          ageGroup: res.data.ageGroup || "",
          contact: res.data.contact || "",
          address: res.data.address || "",
          image: res.data.image || "",
        });
      } catch (err) {
        setError(err.response?.data?.error || "Unable to load academy.");
      } finally {
        setLoading(false);
      }
    };

    fetchAcademy();
  }, [id]);

  if (loading) return <div className="empty-state p-4 text-center">Loading...</div>;
  if (error) return <div className="empty-state p-4 text-center text-danger">{error}</div>;
  if (!academy) return <div className="empty-state p-4 text-center">Academy not found.</div>;

  return (
    <section className="section-card py-4 mb-5">
      <div className="px-3 px-md-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Back</button>
          <button className="btn btn-outline-primary" onClick={() => setEditMode(!editMode)}>{editMode ? 'Cancel' : 'Edit'}</button>
        </div>

        {status.message && (
          <div className={`form-status form-status-${status.type} mb-3`}>{status.message}</div>
        )}

        <div className="card academy-card shadow-sm">
          <img
            src={(formData?.image || academy.image) || DEFAULT_IMAGE}
            alt={academy.academyName}
            className="card-img-top"
            style={{ height: 320, objectFit: "cover" }}
          />
          <div className="card-body">
            {!editMode ? (
              <>
                <h2 className="card-title">{academy.academyName}</h2>
                <p className="text-muted mb-2"><strong>Sport:</strong> {academy.sport}</p>
                <p className="text-muted mb-2"><strong>Fees:</strong> ₹{academy.fees}</p>
                <p className="text-muted mb-2"><strong>Age Group:</strong> {academy.ageGroup}</p>
                <p className="text-muted mb-2"><strong>Contact:</strong> {academy.contact}</p>
                <p className="mb-0 mt-3">{academy.address}</p>
              </>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setStatus({ message: 'Saving...', type: 'info' });
                try {
                  const payload = {
                    academyName: formData.academyName,
                    sport: formData.sport,
                    fees: Number(formData.fees) || 0,
                    ageGroup: formData.ageGroup,
                    contact: formData.contact,
                    address: formData.address,
                    image: formData.image,
                  };
                  const res = await api.put(`/academies/${id}`, payload);
                  setAcademy(res.data.academy || res.data);
                  setStatus({ message: res.data.message || 'Saved', type: 'success' });
                  setEditMode(false);
                } catch (err) {
                  console.error('Update error:', err.response || err);
                  setStatus({ message: err.response?.data?.error || 'Error saving', type: 'error' });
                }
              }}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <input className="form-control" name="academyName" value={formData.academyName} onChange={(e) => setFormData({...formData, academyName: e.target.value})} />
                  </div>
                  <div className="col-md-6">
                    <input className="form-control" name="sport" value={formData.sport} onChange={(e) => setFormData({...formData, sport: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <input type="number" className="form-control" name="fees" value={formData.fees} onChange={(e) => setFormData({...formData, fees: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <input className="form-control" name="ageGroup" value={formData.ageGroup} onChange={(e) => setFormData({...formData, ageGroup: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <input className="form-control" name="contact" value={formData.contact} onChange={(e) => setFormData({...formData, contact: e.target.value})} />
                  </div>
                  <div className="col-12">
                    <input className="form-control" name="address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                  </div>
                  <div className="col-12">
                    <input className="form-control" name="image" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
                  </div>
                </div>
                <div className="mt-3 text-end">
                  <button className="btn btn-primary" type="submit">Save changes</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
