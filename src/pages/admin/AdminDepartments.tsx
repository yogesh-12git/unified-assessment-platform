import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import {
  Building,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Users,
  Search,
  X,
  Code,
  GraduationCap,
} from 'lucide-react';
import { Department } from '../../types';

export const AdminDepartments: React.FC = () => {
  const { departments, addDepartment, updateDepartment, deleteDepartment, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [headOfDepartment, setHeadOfDepartment] = useState('');
  const [coursesInput, setCoursesInput] = useState('');
  const [courses, setCourses] = useState<string[]>([]);
  const [totalStudents, setTotalStudents] = useState(120);
  const [totalInstructors, setTotalInstructors] = useState(8);

  // Delete Confirm
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = departments.filter((d) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.headOfDepartment.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    setEditingDept(null);
    setName('');
    setCode('');
    setHeadOfDepartment('Prof. Marcus Vance');
    setCourses(['Introduction to Computing', 'Software Design Patterns']);
    setTotalStudents(120);
    setTotalInstructors(8);
    setModalOpen(true);
  };

  const openEditModal = (d: Department) => {
    setEditingDept(d);
    setName(d.name);
    setCode(d.code);
    setHeadOfDepartment(d.headOfDepartment);
    setCourses(d.courses);
    setTotalStudents(d.totalStudents);
    setTotalInstructors(d.totalInstructors);
    setModalOpen(true);
  };

  const handleAddCourseTag = () => {
    if (coursesInput.trim() && !courses.includes(coursesInput.trim())) {
      setCourses([...courses, coursesInput.trim()]);
      setCoursesInput('');
    }
  };

  const handleRemoveCourseTag = (courseName: string) => {
    setCourses(courses.filter((c) => c !== courseName));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      addToast('error', 'Validation Error', 'Department name and code are mandatory.');
      return;
    }

    if (editingDept) {
      updateDepartment(editingDept.id, {
        name,
        code,
        headOfDepartment,
        courses,
        totalStudents: Number(totalStudents),
        totalInstructors: Number(totalInstructors),
      });
      addToast('success', 'Department Updated', `Updated ${name} department.`);
    } else {
      addDepartment({
        name,
        code,
        headOfDepartment,
        courses,
        totalStudents: Number(totalStudents),
        totalInstructors: Number(totalInstructors),
      });
      addToast('success', 'Department Created', `Successfully provisioned ${name}.`);
    }

    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (deletingId) {
      deleteDepartment(deletingId);
      addToast('success', 'Department Deleted', 'Department was removed from directory.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academic Schools & Department Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Organize degree programs, course offerings, and faculty chair assignments
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search department, curriculum code, or Dean..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 shadow-xs"
        />
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((dept) => (
          <div
            key={dept.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono">
                  {dept.code}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(dept)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Edit Department"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingId(dept.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Delete Department"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {dept.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Department Chair: <strong className="text-slate-700 dark:text-slate-200">{dept.headOfDepartment}</strong>
              </p>

              <div className="mt-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Active Course Offerings ({dept.courses.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {dept.courses.map((course, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 rounded-lg text-[11px] font-medium"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-blue-500" />
                <span>{dept.totalStudents} Enrolled Students</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-500" />
                <span>{dept.totalInstructors} Faculty</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Department Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingDept ? 'Edit Academic Department' : 'Create New Academic Department'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Department Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electrical & Computer Engineering"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Dept Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ECE"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Head of Department / Dean
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Jennifer Hayes"
                  value={headOfDepartment}
                  onChange={(e) => setHeadOfDepartment(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Total Enrolled Students
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={totalStudents}
                    onChange={(e) => setTotalStudents(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Total Faculty Members
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={totalInstructors}
                    onChange={(e) => setTotalInstructors(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Course tags input */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Course Offerings
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="e.g. Digital Signal Processing"
                    value={coursesInput}
                    onChange={(e) => setCoursesInput(e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCourseTag}
                    className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {courses.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs"
                    >
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCourseTag(c)}
                        className="hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs shadow-blue-600/20 cursor-pointer"
                >
                  {editingDept ? 'Update Department' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Department Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              Remove Department?
            </h3>
            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              This will remove the department record. Associated users will be unassigned.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
