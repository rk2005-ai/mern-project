import { useEffect, useState } from "react";
import Modal from "../../components/common/Modal";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

export default function UserEditModal({ open, user, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    role: "USER",
    active: true,
  });

  useEffect(() => {
    if (!open || !user) {
      return;
    }

    setForm({
      fullName: user.fullName,
      phoneNumber: user.phoneNumber || "",
      role: user.role,
      active: user.active,
    });
  }, [open, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);
  }

  return (
    <Modal
      open={open}
      title="Update user"
      subtitle="Adjust member status and role-based access without exposing passwords."
      onClose={onClose}
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
        <Input
          label="Full name"
          value={form.fullName}
          onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
        />
        <Input
          label="Phone number"
          value={form.phoneNumber}
          onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
        />
        <Select
          label="Role"
          value={form.role}
          onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
        >
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </Select>
        <Select
          label="Status"
          value={String(form.active)}
          onChange={(event) => setForm((current) => ({ ...current, active: event.target.value === "true" }))}
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>

        <div className="md:col-span-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="secondary" disabled={submitting}>
            {submitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
