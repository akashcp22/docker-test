import { useEffect, useState } from "react";
// Assuming these are your existing API imports
import {
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  addUserToGroup,
  removeUserFromGroup,
  getUsers,
} from "../api/groupApi";

// --- Icons (Embedded for Copy-Paste simplicity) ---
const SearchIcon = () => <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
const PlusIcon = () => <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
const UserIcon = () => <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const TrashIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const EditIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const Spinner = () => <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>;

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]); 
  const [search, setSearch] = useState("");
  
  // UI States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  
  // Selection
  const [editingGroup, setEditingGroup] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null); 
  const [selectedUserId, setSelectedUserId] = useState("");

  const [form, setForm] = useState({ name: "", description: "" });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [groupRes, userRes] = await Promise.all([getGroups(), getUsers()]);
      setGroups(groupRes.data);
      setUsers(userRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Optional: Add a toast notification here
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Actions ---

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent form reload
    setSubmitting(true);
    try {
      if (editingGroup) {
        await updateGroup(editingGroup._id, form);
      } else {
        await createGroup(form);
      }
      closeFormModal();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Error saving group");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this group? This cannot be undone.")) return;
    try {
      await deleteGroup(id);
      setGroups(prev => prev.filter(g => g._id !== id)); // Optimistic update
    } catch (error) {
      alert("Failed to delete group");
      fetchData(); // Revert on fail
    }
  };

  // --- Member Actions ---

  const openMembersModal = (group) => {
    setSelectedGroup(group);
    setShowMembersModal(true);
    setSelectedUserId(""); 
  };

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    setSubmitting(true);
    try {
      await addUserToGroup(selectedGroup._id, selectedUserId);
      // Update local state without refetching entire DB for speed
      const userToAdd = users.find(u => u._id === selectedUserId);
      const updatedMembers = [...selectedGroup.members, userToAdd];
      
      // Update the specific group in the main list
      setGroups(groups.map(g => g._id === selectedGroup._id ? { ...g, members: updatedMembers } : g));
      setSelectedGroup({ ...selectedGroup, members: updatedMembers });
      setSelectedUserId("");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Remove this user from the group?")) return;
    try {
      await removeUserFromGroup(selectedGroup._id, userId);
      const updatedMembers = selectedGroup.members.filter(m => m._id !== userId);
      
      setGroups(groups.map(g => g._id === selectedGroup._id ? { ...g, members: updatedMembers } : g));
      setSelectedGroup({ ...selectedGroup, members: updatedMembers });
    } catch (error) {
      alert("Failed to remove user");
    }
  };

  // --- Helpers ---

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingGroup(null);
    setForm({ name: "", description: "" });
  };

  const availableUsers = users.filter((user) => 
    !selectedGroup?.members.some((member) => member._id === user._id)
  );

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  // Helper to generate initials avatar
  const Avatar = ({ name }) => (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600">
      {name.substring(0, 2).toUpperCase()}
    </div>
  );

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      
      {/* --- Header Section --- */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Groups</h1>
          <p className="text-slate-500 mt-1">Manage groups and member assignments</p>
        </div>
        
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Search Bar */}
          <div className="relative group">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder="Search groups..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            onClick={() => setShowFormModal(true)}
            className="flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <PlusIcon /> Create Group
          </button>
        </div>
      </div>

      {/* --- Main Table Content --- */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-50 p-4">
              <UserIcon /> {/* Using generic icon for empty state */}
            </div>
            <h3 className="text-lg font-medium text-slate-900">No groups found</h3>
            <p className="mt-1 text-slate-500">
              {search ? `No results for "${search}"` : "Get started by creating a new group."}
            </p>
            {!search && (
              <button
                onClick={() => setShowFormModal(true)}
                className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                Create your first group &rarr;
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Group Name</th>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Members</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGroups.map((group) => (
                  <tr key={group._id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <Avatar name={group.name} />
                        {group.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-slate-500">
                      {group.description || <span className="text-slate-400 italic">No description</span>}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openMembersModal(group)}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                      >
                        <span className="flex items-center gap-1">
                          <UserIcon /> {group.members.length}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="text-blue-600">Manage</span>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingGroup(group);
                            setForm({ name: group.name, description: group.description });
                            setShowFormModal(true);
                          }}
                          className="rounded p-2 text-slate-400 hover:bg-yellow-50 hover:text-yellow-600 transition-colors"
                          title="Edit"
                        >
                          <EditIcon />
                        </button>
                        <button
                          onClick={() => handleDelete(group._id)}
                          className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- CREATE/EDIT MODAL --- */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
          <form onSubmit={handleSubmit} className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-6 py-4 bg-slate-50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-900">
                {editingGroup ? "Edit Group" : "Create New Group"}
              </h3>
              <button type="button" onClick={closeFormModal} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
                <input
                  required
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., Marketing Team"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  rows="3"
                  placeholder="What is this group for?"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={closeFormModal}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-70"
              >
                {submitting ? <><Spinner /> Saving...</> : "Save Group"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- MANAGE MEMBERS MODAL --- */}
      {showMembersModal && selectedGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="flex w-full max-w-lg flex-col rounded-xl bg-white shadow-2xl max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
              <div>
                <h3 className="font-semibold text-slate-900">Manage Members</h3>
                <p className="text-xs text-slate-500">{selectedGroup.name}</p>
              </div>
              <button onClick={() => setShowMembersModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {/* Add User Bar */}
              <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <label className="mb-2 block text-xs font-semibold uppercase text-blue-800">Add new member</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <select
                      className="w-full appearance-none rounded-md border border-blue-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                    >
                      <option value="">Select a user...</option>
                      {availableUsers.map(user => (
                        <option key={user._id} value={user._id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleAddMember}
                    disabled={!selectedUserId || submitting}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Adding..." : "Add"}
                  </button>
                </div>
                {availableUsers.length === 0 && (
                  <p className="mt-2 text-xs text-blue-600">All available users are already in this group.</p>
                )}
              </div>

              {/* List */}
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                Current Members <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{selectedGroup.members.length}</span>
              </h4>
              
              {selectedGroup.members.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center">
                  <p className="text-sm text-slate-500">No members yet.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {selectedGroup.members.map((member) => (
                    <li key={member._id} className="flex items-center justify-between p-3 hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                         <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                           {member.name.substring(0,2).toUpperCase()}
                         </div>
                         <div className="flex flex-col">
                           <span className="text-sm font-medium text-slate-900">{member.name}</span>
                           <span className="text-xs text-slate-500">{member.email}</span>
                         </div>
                      </div>
                      <button
                        onClick={() => handleRemoveMember(member._id)}
                        className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 px-6 py-4 bg-slate-50 flex justify-end">
              <button
                onClick={() => setShowMembersModal(false)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}