import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { role, customer } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Delivery Agent Panel</h1>
          <p className="muted">
            Signed in as {customer?.name || 'Delivery Agent'} ({role}). This route is lazy-loaded
            on demand.
          </p>
        </div>
      </div>

      <div className="card agent-placeholder">
        <h2>Parcel Status Updates</h2>
        <p className="muted">
          Placeholder workspace for advancing assigned parcels sequentially along the delivery
          lifecycle:
        </p>

        <div className="flow-steps">
          {STATUS_FLOW.map((step, index) => (
            <div key={step} className="flow-step">
              <span className="flow-index">{index + 1}</span>
              <span className="flow-name">{step}</span>
            </div>
          ))}
        </div>

        <div className="placeholder-note">
          Use <code>PATCH /api/v1/parcels/:id/status</code> to advance a parcel to the next stage
          or <code>PATCH /api/v1/hubs/:id</code> to toggle hub operational status and invalidate the
          cached hub list.
        </div>
      </div>
    </section>
  );
}
