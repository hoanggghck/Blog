"use client";
import { FileText, BookOpen, PenLine, TrendingUp, Users } from "lucide-react";

// ---------------------------------------------------------------------------
// Mock data — replace with real API calls when backend is ready
// ---------------------------------------------------------------------------
const MOCK_STATS = {
  total: 128,
  published: 95,
  draft: 33,
  categoryStats: [
    { id: 1, name: "Công nghệ", count: 42, color: "#6366f1" },
    { id: 2, name: "Lập trình", count: 35, color: "#3b82f6" },
    { id: 3, name: "Thiết kế", count: 20, color: "#ec4899" },
    { id: 4, name: "Kinh doanh", count: 18, color: "#f59e0b" },
    { id: 5, name: "Khác", count: 13, color: "#10b981" },
  ],
  topAuthors: [
    { name: "Nguyễn Văn A", count: 30 },
    { name: "Trần Thị B", count: 25 },
    { name: "Lê Văn C", count: 18 },
    { name: "Phạm Thị D", count: 14 },
    { name: "Hoàng Văn E", count: 8 },
  ],
  recentBlogs: [
    {
      id: 1,
      title: "Giới thiệu về React Server Components",
      author: { name: "Nguyễn Văn A" },
      category: { name: "Lập trình" },
      createdAt: "2026-04-14T08:00:00Z",
      status: 1,
    },
    {
      id: 2,
      title: "Tailwind CSS 4.0 có gì mới?",
      author: { name: "Trần Thị B" },
      category: { name: "Thiết kế" },
      createdAt: "2026-04-13T10:30:00Z",
      status: 1,
    },
    {
      id: 3,
      title: "Zustand vs Redux: So sánh toàn diện",
      author: { name: "Lê Văn C" },
      category: { name: "Công nghệ" },
      createdAt: "2026-04-12T14:00:00Z",
      status: 0,
    },
    {
      id: 4,
      title: "Xây dựng REST API với NestJS",
      author: { name: "Phạm Thị D" },
      category: { name: "Lập trình" },
      createdAt: "2026-04-11T09:15:00Z",
      status: 1,
    },
    {
      id: 5,
      title: "UI/UX trends 2026",
      author: { name: "Hoàng Văn E" },
      category: { name: "Thiết kế" },
      createdAt: "2026-04-10T16:45:00Z",
      status: 0,
    },
  ],
};
// ---------------------------------------------------------------------------

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function CategoryBar({
  name,
  count,
  max,
  color,
}: {
  name: string;
  count: number;
  max: number;
  color?: string;
}) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-sm text-gray-600 truncate text-right">{name}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className="h-3 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color || "#6366f1" }}
        />
      </div>
      <span className="w-6 text-sm font-medium text-gray-700 text-right">{count}</span>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function StatisticsFeature() {
  const data = MOCK_STATS;

  const maxCategory = Math.max(...data.categoryStats.map((c) => c.count), 1);
  const maxAuthor = Math.max(...data.topAuthors.map((a) => a.count), 1);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Thống kê bài viết</h2>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Tổng bài viết"
          value={data.total}
          icon={<FileText className="w-5 h-5 text-indigo-600" />}
          color="bg-indigo-50"
        />
        <StatCard
          label="Đã xuất bản"
          value={data.published}
          icon={<BookOpen className="w-5 h-5 text-green-600" />}
          color="bg-green-50"
        />
        <StatCard
          label="Bản nháp"
          value={data.draft}
          icon={<PenLine className="w-5 h-5 text-yellow-600" />}
          color="bg-yellow-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category distribution */}
        <div className="bg-white rounded-xl border shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            <h3 className="font-semibold text-gray-700">Bài viết theo danh mục</h3>
          </div>
          <div className="space-y-3">
            {data.categoryStats.map((cat) => (
              <CategoryBar
                key={cat.id}
                name={cat.name}
                count={cat.count}
                max={maxCategory}
                color={cat.color}
              />
            ))}
          </div>
        </div>

        {/* Top authors */}
        <div className="bg-white rounded-xl border shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-indigo-500" />
            <h3 className="font-semibold text-gray-700">Top tác giả</h3>
          </div>
          <div className="space-y-3">
            {data.topAuthors.map((author) => (
              <CategoryBar
                key={author.name}
                name={author.name}
                count={author.count}
                max={maxAuthor}
                color="#10b981"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recent posts */}
      <div className="bg-white rounded-xl border shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 mb-4">Bài viết mới (7 ngày qua)</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="pb-2 font-medium">Tiêu đề</th>
              <th className="pb-2 font-medium">Tác giả</th>
              <th className="pb-2 font-medium">Danh mục</th>
              <th className="pb-2 font-medium">Ngày tạo</th>
              <th className="pb-2 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.recentBlogs.map((blog) => (
              <tr key={blog.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-2 pr-4 max-w-48 truncate font-medium text-gray-800">
                  {blog.title}
                </td>
                <td className="py-2 pr-4 text-gray-600">{blog.author.name}</td>
                <td className="py-2 pr-4">
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                    {blog.category.name}
                  </span>
                </td>
                <td className="py-2 pr-4 text-gray-500">{formatDate(blog.createdAt)}</td>
                <td className="py-2">
                  {blog.status === 1 ? (
                    <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs">
                      Đã xuất bản
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-yellow-50 text-yellow-700 rounded-full text-xs">
                      Bản nháp
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
