"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FolderTree,
  Plus,
  Search,
  RotateCw,
  ArrowRight,
  Layers,
  CheckCircle2,
  AlertCircle,
  Hash,
  Pencil,
  X,
  Check,
} from "lucide-react";
import CreateCategoryModal from "./CreateCategoryModal";
import { adminService } from "@/lib/adminService";

export default function CategoryManagement({ onNavigateToSkills, currentUser, isSuperAdmin }) {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editForm, setEditForm] = useState({ name_en: "", name_bn: "" });
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchCategoriesList = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to fetch categories:", err);
      showToast("Failed to load categories. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        fetchCategoriesList();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fetchCategoriesList]);

  const handleStartEdit = (cat) => {
    setUpdateError("");
    setEditingCategory(cat);
    setEditForm({
      name_en: cat.name_en || cat.name || "",
      name_bn: cat.name_bn || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setUpdateError("");

    if (!editForm.name_en.trim()) {
      setUpdateError("Category name in English cannot be empty.");
      return;
    }
    if (!editForm.name_bn.trim()) {
      setUpdateError("Category name in Bangla cannot be empty.");
      return;
    }

    setIsUpdating(true);
    try {
      const response = await adminService.updateCategory(editingCategory.id, {
        name_en: editForm.name_en.trim(),
        name_bn: editForm.name_bn.trim(),
      });
      setEditingCategory(null);
      showToast(response?.message || `Category "${editForm.name_en.trim()}" updated successfully!`);
      await fetchCategoriesList();
    } catch (err) {
      const msg = err.message || "Failed to update category.";
      setUpdateError(msg);
      showToast(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatBilingual = (bn, en, fallback = "") => {
    const cleanBn = typeof bn === "string" ? bn.trim() : "";
    const cleanEn = typeof en === "string" ? en.trim() : "";
    if (cleanBn && cleanEn) {
      return cleanBn === cleanEn ? cleanBn : `${cleanBn} (${cleanEn})`;
    }
    return cleanBn || cleanEn || fallback;
  };

  const filteredCategories = categories.filter((cat) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const name = String(cat.name || "").toLowerCase();
    const nameEn = String(cat.name_en || "").toLowerCase();
    const nameBn = String(cat.name_bn || "").toLowerCase();
    const id = String(cat.id);
    return name.includes(q) || nameEn.includes(q) || nameBn.includes(q) || id.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Screen Header & Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#16654e] flex items-center justify-center">
              <FolderTree className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Category Management
            </h1>
          </div>
          <p className="mt-1 text-xs text-gray-500 font-medium">
            Manage top-level service categories available on the Nirbhor platform.
          </p>
        </div>

        {/* Action Bar (Add Category available to both Admin and Super Admin) */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCategoriesList}
            disabled={isLoading}
            className="p-2 text-gray-500 hover:text-[#16654e] hover:bg-emerald-50 rounded-xl transition cursor-pointer disabled:opacity-40"
            title="Refresh Categories"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? "animate-spin text-[#16654e]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16654e] text-white text-xs font-bold shadow-md shadow-[#16654e]/20 hover:bg-[#125743] hover:shadow-lg transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Filter and Stats Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-100">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-black absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories by name or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 text-black placeholder:text-black focus:outline-none focus:ring-2 focus:ring-[#16654e] focus:border-transparent"
          />
        </div>

        <div className="text-xs font-semibold text-gray-500 flex items-center gap-2">
          <span>Total Categories:</span>
          {!isLoading && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#16654e] font-bold">
              {categories.length}
            </span>
          )}
        </div>
      </div>

      {/* Category Cards / Table */}
      {isLoading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-gray-100">
          <div className="w-8 h-8 border-3 border-[#16654e]/30 border-t-[#16654e] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-gray-500">Loading categories from server...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-gray-100">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-700">No categories found</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? "No categories match your search criteria. Try a different query."
              : "No categories have been created yet. Click 'Add Category' above to create one."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-start mb-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 border border-gray-200/60">
                    <Hash className="w-3 h-3 text-gray-500" />
                    <span>ID: {cat.id}</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900 group-hover:text-[#16654e] transition-colors leading-snug text-center">
                  {formatBilingual(cat.name_bn, cat.name_en, cat.name)}
                </h3>
              </div>

              <div className="mt-5 pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateToSkills && onNavigateToSkills(cat.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16654e] hover:text-[#114b39] transition cursor-pointer group/btn"
                >
                  <span>View Skills</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => handleStartEdit(cat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#16654e] bg-emerald-50 hover:bg-[#16654e] hover:text-white border border-emerald-200/90 transition-all cursor-pointer shadow-2xs"
                  title="Update Category"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Update</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Category Modal */}
      <CreateCategoryModal
        isOpen={isCreateModalOpen}
        isSuperAdmin={isSuperAdmin}
        onClose={() => setIsCreateModalOpen(false)}
        onCategoryCreated={(msg) => {
          showToast(msg);
          fetchCategoriesList();
        }}
      />

      {/* Update Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#16654e] flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900">
                    Update Category #{editingCategory.id}
                  </h3>
                  <p className="text-[11px] text-gray-500 font-medium">
                    PATCH /api/v1/category/{editingCategory.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                disabled={isUpdating}
                className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              {updateError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  <span>{updateError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category Name (English) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name_en}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, name_en: e.target.value }))}
                  placeholder="e.g. Home Repairs"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#16654e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category Name (Bangla) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name_bn}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, name_bn: e.target.value }))}
                  placeholder="যেমন: বাসা মেরামত"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#16654e]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-[#16654e] text-white text-xs font-bold shadow-md shadow-[#16654e]/20 hover:bg-[#125743] transition cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  <span>{isUpdating ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

