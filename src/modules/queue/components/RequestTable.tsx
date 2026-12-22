import { IRequest } from "@/database/types";
import {
  NOT_RUN_LABEL,
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  REASON_LABELS,
} from "../config";

const AssignmentStatus = ({ request }: { request: IRequest }) => {
  if (request.assignedAgentId) {
    return (
      <span className="font-medium">
        {request.assignedAgentName} ({request.assignedAgentId})
      </span>
    );
  }
  if (request.unassignedReason) {
    return (
      <span className="text-red-600">
        Unassigned - {REASON_LABELS[request.unassignedReason]}
      </span>
    );
  }
  return <span className="opacity-40">{NOT_RUN_LABEL}</span>;
};

const formatDate = (date: string) =>
  `${new Date(date).toLocaleString("en-IN", { timeZone: "UTC" })} UTC`;

interface IRequestTableProps {
  requests: IRequest[];
  isLoading: boolean;
}

const RequestTable = ({ requests, isLoading }: IRequestTableProps) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
      {isLoading ? (
        <p className="p-6 text-[14px] opacity-40">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="p-6 text-[14px] opacity-40">No requests found.</p>
      ) : (
        <>
          {/* Cards on small screens */}
          <div className="sm:hidden divide-y divide-gray-100">
            {requests.map((request) => (
              <div key={request.id} className="p-4 text-[13px]">
                <div className="flex justify-between gap-2">
                  <p className="font-medium">
                    {request.id} - {request.title}
                  </p>
                  <span
                    className={`h-fit px-2 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
                      PRIORITY_COLORS[request.priority]
                    }`}
                  >
                    {request.priority} - {PRIORITY_LABELS[request.priority]}
                  </span>
                </div>
                <p className="text-[12px] opacity-50 mt-1">
                  Skill: {request.skill} | Effort: {request.effortPoints}
                </p>
                <p className="text-[11px] opacity-40">
                  {formatDate(request.createdAt)}
                </p>
                <p className="mt-2">
                  <AssignmentStatus request={request} />
                </p>
              </div>
            ))}
          </div>

          <table className="hidden sm:table w-full text-[13px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-semibold opacity-50">
                  ID
                </th>
                <th className="text-left px-4 py-3 font-semibold opacity-50">
                  Request
                </th>
                <th className="text-left px-4 py-3 font-semibold opacity-50">
                  Priority
                </th>
                <th className="text-left px-4 py-3 font-semibold opacity-50">
                  Skill
                </th>
                <th className="text-center px-4 py-3 font-semibold opacity-50">
                  Effort
                </th>
                <th className="text-left px-4 py-3 font-semibold opacity-50">
                  Assigned to
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="px-4 py-3 font-medium">{request.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{request.title}</p>
                    <p className="text-[11px] opacity-40">
                      {formatDate(request.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-[11px] font-medium ${
                        PRIORITY_COLORS[request.priority]
                      }`}
                    >
                      {request.priority} - {PRIORITY_LABELS[request.priority]}
                    </span>
                  </td>
                  <td className="px-4 py-3">{request.skill}</td>
                  <td className="px-4 py-3 text-center">
                    {request.effortPoints}
                  </td>
                  <td className="px-4 py-3">
                    <AssignmentStatus request={request} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default RequestTable;
