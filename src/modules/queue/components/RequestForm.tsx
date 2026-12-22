import { useState } from "react";
import { IRequest, Skill } from "@/database/types";
import { ResponseType } from "@/lib/types";
import {
  EFFORT_OPTIONS,
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  SKILL_OPTIONS,
} from "../config";
import { useCreateRequestApi } from "../services";
import { IRequestForm } from "../types";

const EMPTY_FORM: IRequestForm = {
  title: "",
  priority: "",
  skill: "",
  effortPoints: "",
};

interface IRequestFormProps {
  onCreated: (request: IRequest) => void;
}

const RequestForm = ({ onCreated }: IRequestFormProps) => {
  const [form, setForm] = useState<IRequestForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof IRequestForm, string>>
  >({});
  const [serverError, setServerError] = useState("");

  const { createRequestApi, isLoading } = useCreateRequestApi();

  const set = (field: keyof IRequestForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    const title = form.title.trim();
    if (!title) e.title = "Title is required";
    else if (title.length < 3) e.title = "Title must be at least 3 characters";
    else if (title.length > 120)
      e.title = "Title must be at most 120 characters";
    if (!form.priority) e.priority = "Select a priority";
    if (!form.skill) e.skill = "Select a skill";
    if (!form.effortPoints) e.effortPoints = "Select effort";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    const { data } = await createRequestApi({
      title: form.title.trim(),
      priority: Number(form.priority),
      skill: form.skill as Skill,
      effortPoints: Number(form.effortPoints),
    });

    if (data?.responseType === ResponseType.Success) {
      setForm(EMPTY_FORM);
      onCreated(data.data);
    } else {
      setServerError(
        typeof data?.data === "string"
          ? data.data
          : data?.message || "Could not create the request",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-lg p-4 mb-6"
    >
      <h2 className="text-[15px] font-semibold mb-3">Add request</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3 items-start">
        <div>
          <label className="block text-[12px] font-semibold opacity-60 mb-1">
            Title
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Checkout page error"
            className={`w-full border rounded-md px-3 py-2 text-[14px] outline-none focus:border-blue-500 ${
              errors.title ? "border-red-400" : "border-gray-200"
            }`}
          />
          {errors.title && (
            <p className="text-[11px] text-red-500 mt-0.5">{errors.title}</p>
          )}
        </div>

        <div>
          <label className="block text-[12px] font-semibold opacity-60 mb-1">
            Priority
          </label>
          <select
            value={form.priority}
            onChange={(e) => set("priority", e.target.value)}
            className={`w-full border rounded-md px-3 py-2 text-[14px] bg-white outline-none focus:border-blue-500 ${
              errors.priority ? "border-red-400" : "border-gray-200"
            }`}
          >
            <option value="">Select</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p} - {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
          {errors.priority && (
            <p className="text-[11px] text-red-500 mt-0.5">{errors.priority}</p>
          )}
        </div>

        <div>
          <label className="block text-[12px] font-semibold opacity-60 mb-1">
            Skill
          </label>
          <select
            value={form.skill}
            onChange={(e) => set("skill", e.target.value)}
            className={`w-full border rounded-md px-3 py-2 text-[14px] bg-white outline-none focus:border-blue-500 ${
              errors.skill ? "border-red-400" : "border-gray-200"
            }`}
          >
            <option value="">Select</option>
            {SKILL_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.skill && (
            <p className="text-[11px] text-red-500 mt-0.5">{errors.skill}</p>
          )}
        </div>

        <div>
          <label className="block text-[12px] font-semibold opacity-60 mb-1">
            Effort
          </label>
          <select
            value={form.effortPoints}
            onChange={(e) => set("effortPoints", e.target.value)}
            className={`w-full border rounded-md px-3 py-2 text-[14px] bg-white outline-none focus:border-blue-500 ${
              errors.effortPoints ? "border-red-400" : "border-gray-200"
            }`}
          >
            <option value="">Select</option>
            {EFFORT_OPTIONS.map((points) => (
              <option key={points} value={points}>
                {points}
              </option>
            ))}
          </select>
          {errors.effortPoints && (
            <p className="text-[11px] text-red-500 mt-0.5">
              {errors.effortPoints}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="sm:mt-[22px] bg-blue-600 text-white px-5 py-2 rounded-md text-[14px] font-medium disabled:opacity-50"
        >
          {isLoading ? "Adding..." : "Add"}
        </button>
      </div>

      {serverError && (
        <p className="text-[12px] text-red-600 mt-3">{serverError}</p>
      )}
    </form>
  );
};

export default RequestForm;
