import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getMyItems,
  getMyRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  returnRequest,
  deleteItem,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

const statusBadge = (status) => {
  const map = {
    Available: 'badge-available',
    Borrowed: 'badge-borrowed',
    Pending: 'badge-pending',
    Accepted: 'badge-accepted',
    Rejected: 'badge-rejected',
    Returned: 'badge-returned',
  };
  return <span className={map[status] || 'badge-pending'}>{status}</span>;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('myItems');
  const [myItems, setMyItems] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(''); // stores the reqId currently processing

  const fetchAll = async () => {
    setLoading(true);
    setFetchError('');
    setActionError('');
    try {
      const [itemsRes, myReqRes, recReqRes] = await Promise.all([
        getMyItems(),
        getMyRequests(),
        getReceivedRequests(),
      ]);
      setMyItems(itemsRes.data);
      setMyRequests(myReqRes.data);
      setReceivedRequests(recReqRes.data);
    } catch (err) {
      setFetchError(err.response?.data?.message || 'Failed to load dashboard data. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const withAction = async (fn, id) => {
    setActionError('');
    setActionLoading(id);
    try {
      await fn();
      fetchAll();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed. Please try again.');
    } finally {
      setActionLoading('');
    }
  };

  const handleAccept = (id) => {
    if (!window.confirm('Accept this borrow request? Other pending requests for this item will be rejected.')) return;
    withAction(() => acceptRequest(id), `accept-${id}`);
  };

  const handleReject = (id) => {
    if (!window.confirm('Reject this request?')) return;
    withAction(() => rejectRequest(id), `reject-${id}`);
  };

  const handleReturn = (id) => {
    if (!window.confirm('Mark this item as returned?')) return;
    withAction(() => returnRequest(id), `return-${id}`);
  };

  const handleDeleteItem = (id) => {
    if (!window.confirm('Delete this item? All associated requests will also be removed.')) return;
    withAction(() => deleteItem(id), `delete-${id}`);
  };

  const tabs = [
    { key: 'myItems', label: `My Items (${myItems.length})` },
    { key: 'myRequests', label: `My Requests (${myRequests.length})` },
    { key: 'received', label: `Received (${receivedRequests.length})` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link to="/add-item" className="btn-primary">+ Add Item</Link>
      </div>

      {/* Action error banner */}
      {actionError && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="text-red-400 hover:text-red-600 font-bold ml-4">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key
                ? 'bg-white text-green-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-green-600"></div>
        </div>
      ) : fetchError ? (
        <div className="text-center py-16">
          <p className="text-red-500 mb-3">{fetchError}</p>
          <button onClick={fetchAll} className="btn-secondary">Retry</button>
        </div>
      ) : (
        <>
          {/* ── My Items Tab ── */}
          {tab === 'myItems' && (
            <div>
              {myItems.length === 0 ? (
                <div className="text-center text-gray-400 py-16">
                  <p className="text-4xl mb-3">📦</p>
                  <p>You haven't listed any items yet.</p>
                  <Link to="/add-item" className="text-green-600 font-medium hover:underline mt-2 inline-block">
                    Share your first item →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {myItems.map((item) => (
                    <div key={item._id} className="card flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-800 truncate">{item.title}</h3>
                          {statusBadge(item.status)}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {item.category} · {item.condition}
                        </p>
                        {item.location && (
                          <p className="text-xs text-gray-400 mt-0.5">📍 {item.location}</p>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Link to={`/items/${item._id}`} className="btn-secondary text-sm py-1.5 px-3">
                          View
                        </Link>
                        <Link to={`/edit-item/${item._id}`} className="btn-secondary text-sm py-1.5 px-3">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteItem(item._id)}
                          disabled={actionLoading === `delete-${item._id}`}
                          className="btn-danger text-sm py-1.5 px-3"
                        >
                          {actionLoading === `delete-${item._id}` ? '...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── My Requests Tab ── */}
          {tab === 'myRequests' && (
            <div>
              {myRequests.length === 0 ? (
                <div className="text-center text-gray-400 py-16">
                  <p className="text-4xl mb-3">📬</p>
                  <p>You haven't made any requests yet.</p>
                  <Link to="/items" className="text-green-600 font-medium hover:underline mt-2 inline-block">
                    Browse items →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {myRequests.map((req) => (
                    <div key={req._id} className="card">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-800">
                              {req.item?.title || 'Item deleted'}
                            </h3>
                            {statusBadge(req.status)}
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">
                            Owner: {req.owner?.name}
                          </p>
                          {req.item?.location && (
                            <p className="text-xs text-gray-400 mt-0.5">📍 {req.item.location}</p>
                          )}
                          {req.message && (
                            <p className="text-sm text-gray-600 mt-1 italic">"{req.message}"</p>
                          )}

                          {/* Contact info — only visible when Accepted */}
                          {req.status === 'Accepted' && req.owner && (
                            <div className="mt-3 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
                              <p className="font-semibold text-green-700 mb-1">📞 Owner Contact</p>
                              <p className="text-gray-700">
                                <span className="font-medium">Email: </span>
                                <a href={`mailto:${req.owner.email}`} className="text-green-700 underline">
                                  {req.owner.email}
                                </a>
                              </p>
                              {req.owner.phone && (
                                <p className="text-gray-700">
                                  <span className="font-medium">Mobile: </span>
                                  <a href={`tel:${req.owner.phone}`} className="text-green-700 underline font-semibold">
                                    {req.owner.phone}
                                  </a>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0 flex-wrap">
                          {req.item && (
                            <Link
                              to={`/items/${req.item._id}`}
                              className="btn-secondary text-sm py-1.5 px-3"
                            >
                              View Item
                            </Link>
                          )}
                          {/* Borrower can also mark item as returned */}
                          {req.status === 'Accepted' && (
                            <button
                              onClick={() => handleReturn(req._id)}
                              disabled={actionLoading === `return-${req._id}`}
                              className="btn-secondary text-sm py-1.5 px-3"
                            >
                              {actionLoading === `return-${req._id}` ? '...' : 'Mark Returned'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Received Requests Tab ── */}
          {tab === 'received' && (
            <div>
              {receivedRequests.length === 0 ? (
                <div className="text-center text-gray-400 py-16">
                  <p className="text-4xl mb-3">📥</p>
                  <p>No requests received yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {receivedRequests.map((req) => (
                    <div key={req._id} className="card">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-800">
                              {req.item?.title || 'Item deleted'}
                            </h3>
                            {statusBadge(req.status)}
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">
                            Requested by: {req.requester?.name}{' '}
                            <span className="text-gray-400">({req.requester?.email})</span>
                          </p>
                          {req.item?.location && (
                            <p className="text-xs text-gray-400 mt-0.5">📍 {req.item.location}</p>
                          )}
                          {req.message && (
                            <p className="text-sm text-gray-600 mt-1 italic">"{req.message}"</p>
                          )}

                          {/* Contact info — only visible when Accepted */}
                          {req.status === 'Accepted' && req.requester && (
                            <div className="mt-3 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
                              <p className="font-semibold text-green-700 mb-1">📞 Borrower Contact</p>
                              <p className="text-gray-700">
                                <span className="font-medium">Email: </span>
                                <a href={`mailto:${req.requester.email}`} className="text-green-700 underline">
                                  {req.requester.email}
                                </a>
                              </p>
                              {req.requester.phone && (
                                <p className="text-gray-700">
                                  <span className="font-medium">Mobile: </span>
                                  <a href={`tel:${req.requester.phone}`} className="text-green-700 underline font-semibold">
                                    {req.requester.phone}
                                  </a>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0 flex-wrap">
                          {req.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleAccept(req._id)}
                                disabled={actionLoading === `accept-${req._id}`}
                                className="btn-primary text-sm py-1.5 px-3"
                              >
                                {actionLoading === `accept-${req._id}` ? '...' : 'Accept'}
                              </button>
                              <button
                                onClick={() => handleReject(req._id)}
                                disabled={actionLoading === `reject-${req._id}`}
                                className="btn-danger text-sm py-1.5 px-3"
                              >
                                {actionLoading === `reject-${req._id}` ? '...' : 'Reject'}
                              </button>
                            </>
                          )}
                          {req.status === 'Accepted' && (
                            <button
                              onClick={() => handleReturn(req._id)}
                              disabled={actionLoading === `return-${req._id}`}
                              className="btn-secondary text-sm py-1.5 px-3"
                            >
                              {actionLoading === `return-${req._id}` ? '...' : 'Mark Returned'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
