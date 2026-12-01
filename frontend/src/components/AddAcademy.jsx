import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function AddAcademy({ onAdded }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    academyName: "",
    sport: "",
    fees: "",
    ageGroup: "",
    address: "",
    contact: "",
    image: "",
  });
  const [status, setStatus] = useState({ message: "", type: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ message: "Saving academy…", type: "info" });

    try {
      const payload = {
        ...formData,
        fees: Number(formData.fees) || 0,
      };
      const res = await api.post("/academies/add", payload);
      console.debug("Add response:", res.data);
      setStatus({ message: res.data.message || "Academy added", type: "success" });
      setFormData({
        academyName: "",
        sport: "",
        fees: "",
        ageGroup: "",
        address: "",
        contact: "",
        image: "",
      });
      // call optional parent refresh, then navigate to detail page
      if (onAdded) onAdded();
      const newId = res.data?.academy?._id || res.data?.academy?.id;
      if (newId) {
        navigate(`/academies/${newId}`);
      }
    } catch (err) {
      console.error("Add academy error:", err.response || err);
      setStatus({
        message: err.response?.data?.error || "Error adding academy.",
        type: "error",
      });
    }
  };

  return (
    <section className="section-card py-4 mb-5">
      <div className="px-3 px-md-4">
        <div className="d-flex flex-column flex-sm-row align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h2>Add Academy</h2>
            <p className="text-muted mb-0">
              Add a new academy with fees, contact details, and an optional image link.
            </p>
          </div>
          {status.message && (
            <div className={`form-status form-status-${status.type}`}>
              {status.message}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <input
                type="text"
                name="academyName"
                placeholder="Academy Name"
                value={formData.academyName}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-md-6">
              <input
                type="text"
                name="sport"
                placeholder="Sport"
                value={formData.sport}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-md-4">
              <input
                type="number"
                name="fees"
                placeholder="Fees"
                value={formData.fees}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-md-4">
              <input
                type="text"
                name="ageGroup"
                placeholder="Age Group"
                value={formData.ageGroup}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-md-4">
              <input
                type="text"
                name="contact"
                placeholder="Contact"
                value={formData.contact}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-12">
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="col-12">
              <input
                type="text"
                name="image"
                placeholder="Image URL"
                value={formData.image}
                onChange={handleChange}
                className="form-control"
              />
            </div>
          </div>

          <div className="mt-4 text-end">
            <button type="submit" className="btn btn-primary btn-lg">
              Add Academy
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default AddAcademy;