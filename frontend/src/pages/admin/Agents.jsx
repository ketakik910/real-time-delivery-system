import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  Mail,
  RefreshCw,
  Loader2,
  AlertCircle,
  Bike,
  ChevronDown,
  Eye,
} from "lucide-react";

import agentApplicationService from "../../services/agentApplicationService";

const PAGE_SIZE = 10;

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
    active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    inactive: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium capitalize ${
        styles[status] || styles.inactive
      }`}
    >
      {status}
    </span>
  );
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4">
      <p className="text-sm text-slate-400">
        Page {page} of {totalPages}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};

const Agents = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("applications");

  const [applications, setApplications] = useState([]);
  const [agents, setAgents] = useState([]);

  const [applicationStatus, setApplicationStatus] = useState("all");
  const [search, setSearch] = useState("");

  const [applicationPage, setApplicationPage] = useState(1);
  const [agentPage, setAgentPage] = useState(1);

  const [applicationMeta, setApplicationMeta] = useState(null);
  const [agentMeta, setAgentMeta] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [rejectingApplication, setRejectingApplication] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Fetch applications and delivery agents.
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const applicationParams = {
          page: applicationPage,
          limit: PAGE_SIZE,
        };

        if (applicationStatus !== "all") {
          applicationParams.status = applicationStatus;
        }

        const agentParams = {
          page: agentPage,
          limit: PAGE_SIZE,
        };

        const [applicationResult, agentResult] = await Promise.all([
          agentApplicationService.getApplications(applicationParams),
          agentApplicationService.getDeliveryAgents(agentParams),
        ]);

        if (cancelled) return;

        setApplications(
          applicationResult.data?.applications || []
        );
        setApplicationMeta(applicationResult.meta || null);

        setAgents(agentResult.data?.agents || []);
        setAgentMeta(agentResult.meta || null);

        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [applicationPage, agentPage, applicationStatus, refreshKey]);

  // Search applications currently loaded.
  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase().trim();

    return applications.filter(
      (application) =>
        application.name?.toLowerCase().includes(query) ||
        application.email?.toLowerCase().includes(query) ||
        application.city?.toLowerCase().includes(query)
    );
  }, [applications, search]);

  // Search agents currently loaded.
  const filteredAgents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return agents.filter(
      (agent) =>
        agent.name?.toLowerCase().includes(query) ||
        agent.email?.toLowerCase().includes(query) ||
        agent.phone?.toLowerCase().includes(query)
    );
  }, [agents, search]);

  // KPI calculations.
  const pendingCount = applications.filter(
    (item) => item.status === "pending"
  ).length;

  const activeCount = agents.filter(
    (agent) => agent.isActive
  ).length;

  // Refresh both tabs.
  const refreshData = () => {
    setRefreshKey((current) => current + 1);
  };

  // Common action handler.
  const runAction = async (key, action, successMessage) => {
    try {
      setActionLoading(key);
      setError("");
      setNotice("");

      const result = await action();

      setNotice(result?.message || successMessage);

      refreshData();

      return result;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setActionLoading("");
    }
  };

  // Approve application.
  const handleApprove = async (application) => {
    const result = await runAction(
      `approve-${application._id}`,
      () =>
        agentApplicationService.approveApplication(application._id),
      "Application approved successfully."
    );

    if (result?.data?.emailSent === false) {
      setNotice(
        "Application approved, but the invitation email could not be sent. Use Resend invitation."
      );
    }
  };

  // Reject application.
  const handleReject = async () => {
    if (!rejectingApplication || !rejectionReason.trim()) return;

    const result = await runAction(
      `reject-${rejectingApplication._id}`,
      () =>
        agentApplicationService.rejectApplication(
          rejectingApplication._id,
          rejectionReason.trim()
        ),
      "Application rejected successfully."
    );

    if (result) {
      setRejectingApplication(null);
      setRejectionReason("");
    }
  };

  // Resend invitation.
  const handleResendInvitation = async (application) => {
    await runAction(
      `resend-${application._id}`,
      () =>
        agentApplicationService.resendInvitation(application._id),
      "Invitation email sent successfully."
    );
  };

  // Activate or deactivate agent.
  const handleAgentStatus = async (agent) => {
    const nextStatus = !agent.isActive;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${agent.name}'s account?`
    );

    if (!confirmed) return;

    await runAction(
      `status-${agent._id}`,
      () =>
        agentApplicationService.updateAgentStatus(
          agent._id,
          nextStatus
        ),
      "Agent status updated successfully."
    );
  };

  const tabs = [
    {
      id: "applications",
      label: "Applications",
      icon: Clock,
    },
    {
      id: "agents",
      label: "Delivery Agents",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-7 text-slate-100">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-400">Management</p>

          <h1 className="mt-1 text-2xl font-bold">
            Agent Management
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Review applications and manage your delivery team.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshData}
          disabled={loading || !!actionLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {notice}
          </span>

          <button
            type="button"
            onClick={() => setNotice("")}
          >
            <XCircle size={17} />
          </button>
        </div>
      )}

      {/* KPI Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Applications shown
            </p>
            <Clock className="text-amber-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold">
            {applications.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Pending review
            </p>
            <UserCheck className="text-blue-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Active agents
            </p>
            <Users className="text-emerald-400" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold">
            {activeCount}

            <span className="ml-2 text-sm font-normal text-slate-500">
              / {agents.length} shown
            </span>
          </p>
        </div>

      </div>

      {/* Tabs and search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div className="flex gap-2 rounded-xl border border-slate-800 bg-slate-900 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          {activeTab === "applications" && (
            <div className="relative">
              <select
                value={applicationStatus}
                onChange={(event) => {
                  setApplicationStatus(event.target.value);
                  setApplicationPage(1);
                }}
                className="w-full appearance-none rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-4 pr-10 text-sm text-slate-200 outline-none focus:border-blue-500 sm:w-44"
              >
                <option value="all">All applications</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-3 text-slate-400"
              />
            </div>
          )}

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or city..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500 sm:w-64"
            />
          </div>

        </div>
      </div>

      {/* Main content */}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Loader2
            className="animate-spin text-blue-400"
            size={30}
          />
        </div>
      ) : activeTab === "applications" ? (

        /* Applications tab */
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

          <div className="border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold">
              Agent Applications
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review applicants before creating delivery-agent accounts.
            </p>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <Users
                className="mx-auto mb-3 text-slate-600"
                size={32}
              />

              <p className="font-medium text-slate-300">
                No applications found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Try changing the filter or search term.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredApplications.map((application) => (
                <div
                  key={application._id}
                  className="flex flex-col gap-4 p-5 xl:flex-row xl:items-center xl:justify-between"
                >

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold">
                        {application.name}
                      </h3>

                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                      <span>{application.email}</span>
                      <span>{application.phone}</span>
                      <span>{application.city}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 capitalize">
                        <Bike size={14} />
                        {application.vehicleType}
                      </span>

                      <span>
                        Applied: {formatDate(application.createdAt)}
                      </span>
                    </div>

                    {application.status === "rejected" &&
                      application.rejectionReason && (
                        <p className="mt-3 text-sm text-red-300">
                          Rejection reason: {application.rejectionReason}
                        </p>
                      )}
                  </div>

                  <div className="flex flex-wrap gap-2">

                    {application.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={!!actionLoading}
                          onClick={() => handleApprove(application)}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium hover:bg-emerald-500 disabled:opacity-50"
                        >
                          {actionLoading === `approve-${application._id}` ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                          Approve
                        </button>

                        <button
                          type="button"
                          disabled={!!actionLoading}
                          onClick={() => {
                            setRejectingApplication(application);
                            setRejectionReason("");
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                        >
                          <UserX size={15} />
                          Reject
                        </button>
                      </>
                    )}

                    {application.status === "approved" && (
                      <button
                        type="button"
                        disabled={!!actionLoading}
                        onClick={() =>
                          handleResendInvitation(application)
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-500/30 px-3 py-2 text-sm text-blue-400 hover:bg-blue-500/10 disabled:opacity-50"
                      >
                        {actionLoading === `resend-${application._id}` ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Mail size={15} />
                        )}
                        Resend invitation
                      </button>
                    )}

                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            page={applicationMeta?.page || applicationPage}
            totalPages={applicationMeta?.totalPages || 0}
            onPageChange={setApplicationPage}
          />

        </div>
      ) : (

        /* Delivery agents tab */
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

          <div className="border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold">
              Delivery Agents
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Manage delivery-agent accounts and account availability.
            </p>
          </div>

          {filteredAgents.length === 0 ? (
            <div className="p-12 text-center">
              <Users
                className="mx-auto mb-3 text-slate-600"
                size={32}
              />

              <p className="font-medium text-slate-300">
                No delivery agents found
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredAgents.map((agent) => (
                <div
                  key={agent._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold">
                        {agent.name}
                      </h3>

                      <StatusBadge
                        status={agent.isActive ? "active" : "inactive"}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                      <span>{agent.email}</span>
                      <span>
                        {agent.phone || "No phone number"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Joined: {formatDate(agent.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/agents/${agent._id}`)
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-500/30 px-3 py-2 text-sm text-blue-400 hover:bg-blue-500/10"
                    >
                      <Eye size={15} />
                      View details
                    </button>

                    <button
                      type="button"
                      disabled={!!actionLoading}
                      onClick={() => handleAgentStatus(agent)}
                      className={`rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50 ${
                        agent.isActive
                          ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                          : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                      }`}
                    >
                      {actionLoading === `status-${agent._id}` ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : agent.isActive ? (
                        "Deactivate"
                      ) : (
                        "Activate"
                      )}
                    </button>

                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            page={agentMeta?.page || agentPage}
            totalPages={agentMeta?.totalPages || 0}
            onPageChange={setAgentPage}
          />

        </div>
      )}

      {/* Reject application modal */}
      {rejectingApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

            <h2 className="text-lg font-semibold">
              Reject application
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              You are rejecting {rejectingApplication.name}'s application.
              Please provide a reason.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
              maxLength={500}
              rows={4}
              placeholder="Enter rejection reason..."
              className="mt-4 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500"
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {rejectionReason.length}/500
            </p>

            <div className="mt-5 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => {
                  setRejectingApplication(null);
                  setRejectionReason("");
                }}
                disabled={!!actionLoading}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReject}
                disabled={!rejectionReason.trim() || !!actionLoading}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Confirm rejection"
                )}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Agents;
