import { PRIORITY_LABELS, PRIORITY_OPTIONS } from "../config";

interface IFiltersProps {
  priority: string;
  assignment: string;
  onPriorityChange: (value: string) => void;
  onAssignmentChange: (value: string) => void;
}

const Filters = ({
  priority,
  assignment,
  onPriorityChange,
  onAssignmentChange,
}: IFiltersProps) => {
  return (
    <div className="flex flex-wrap gap-4 mb-4">
      <div>
        <label className="block text-[12px] font-semibold opacity-60 mb-1">
          Priority
        </label>
        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          className="border border-gray-200 rounded-md px-3 py-2 text-[14px] bg-white outline-none focus:border-blue-500"
        >
          <option value="">All</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p} - {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-[12px] font-semibold opacity-60 mb-1">
          Assignment
        </label>
        <select
          value={assignment}
          onChange={(e) => onAssignmentChange(e.target.value)}
          className="border border-gray-200 rounded-md px-3 py-2 text-[14px] bg-white outline-none focus:border-blue-500"
        >
          <option value="">All</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;
