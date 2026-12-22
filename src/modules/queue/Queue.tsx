"use client";

import { useEffect, useState } from "react";
import { IRequest } from "@/database/types";
import { IAssignmentSummary } from "@/modules/assignments/types";
import { ResponseType } from "@/lib/types";
import Filters from "./components/Filters";
import RequestForm from "./components/RequestForm";
import RequestTable from "./components/RequestTable";
import { REASON_LABELS } from "./config";
import { useFetchRequestsApi, useRunAssignmentApi } from "./services";
import { INotice } from "./types";

const Queue = () => {
  const [requests, setRequests] = useState<IRequest[] | null>(null);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("");
  const [notice, setNotice] = useState<INotice | null>(null);

  const { fetchRequestsApi } = useFetchRequestsApi();
  const { runAssignmentApi, isLoading: isRunning } = useRunAssignmentApi();

  const loadRequests = () => {
    fetchRequestsApi().then(({ data }) => {
      if (data?.responseType === ResponseType.Success) {
        setRequests(data.data);
      } else {
        setRequests([]);
        setNotice({ type: "error", text: "Could not load requests" });
      }
    });
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreated = (request: IRequest) => {
    setNotice({ type: "success", text: `Request ${request.id} added` });
    loadRequests();
  };

  const handleRunAssignment = async () => {
    setNotice(null);
    const { data } = await runAssignmentApi();

    if (data?.responseType !== ResponseType.Success) {
      setNotice({
        type: "error",
        text: data?.message || "Assignment run failed",
      });
      return;
    }

    const summary: IAssignmentSummary = data.data;
    let text = `Assigned ${summary.assignedCount} request(s).`;
    if (summary.unassigned.length > 0) {
      const reasons = summary.unassigned
        .map((item) => `${item.id} (${REASON_LABELS[item.reason]})`)
        .join(", ");
      text += ` ${summary.unassigned.length} still unassigned: ${reasons}`;
    }
    setNotice({ type: "success", text });
    loadRequests();
  };

  const filteredRequests = (requests ?? []).filter((request) => {
    if (priorityFilter && request.priority !== Number(priorityFilter)) {
      return false;
    }
    if (assignmentFilter === "assigned" && !request.assignedAgentId) {
      return false;
    }
    if (assignmentFilter === "unassigned" && request.assignedAgentId) {
      return false;
    }
    return true;
  });

  return (
    <div className="p-4 sm:p-8 max-w-[1100px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-[22px] font-bold">Ops Queue</h1>
        <button
          onClick={handleRunAssignment}
          disabled={isRunning}
          className="bg-blue-600 text-white px-5 py-2 rounded-md text-[14px] font-medium disabled:opacity-50"
        >
          {isRunning ? "Running..." : "Run assignment"}
        </button>
      </div>

      {notice && (
        <p
          className={`mb-4 px-4 py-3 rounded-md text-[13px] ${
            notice.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </p>
      )}

      <RequestForm onCreated={handleCreated} />

      <Filters
        priority={priorityFilter}
        assignment={assignmentFilter}
        onPriorityChange={setPriorityFilter}
        onAssignmentChange={setAssignmentFilter}
      />

      <RequestTable requests={filteredRequests} isLoading={requests === null} />

      {requests && (
        <p className="text-[12px] opacity-40 mt-3">
          Showing {filteredRequests.length} of {requests.length} requests
        </p>
      )}
    </div>
  );
};

export default Queue;
