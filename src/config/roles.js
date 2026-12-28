export const dashboards = {
  super_admin: "/super-admin/dashboard",
  admin: "/admin/dashboard",
  staff: "/staff/dashboard",
  student: "/student/dashboard",
};

export const roleLabels = {
  super_admin: "Super Admin",
  admin: "Admin",
  staff: "Staff",
  student: "Student",
};

// প্রতিটি role-এর রং (Tailwind class পুরো লিখতে হয়, ভাঙা যাবে না)
export const roleThemes = {
  super_admin: {
    logo: "bg-indigo-600",
    active: "bg-indigo-600 text-white shadow-lg shadow-indigo-900/40",
    banner: "from-indigo-600 via-purple-600 to-fuchsia-600",
    badge: "bg-indigo-100 text-indigo-700",
    avatar: "bg-indigo-100 text-indigo-700",
  },
  admin: {
    logo: "bg-blue-600",
    active: "bg-blue-600 text-white shadow-lg shadow-blue-900/40",
    banner: "from-blue-600 via-blue-500 to-cyan-500",
    badge: "bg-blue-100 text-blue-700",
    avatar: "bg-blue-100 text-blue-700",
  },
  staff: {
    logo: "bg-teal-600",
    active: "bg-teal-600 text-white shadow-lg shadow-teal-900/40",
    banner: "from-teal-600 via-teal-500 to-emerald-500",
    badge: "bg-teal-100 text-teal-700",
    avatar: "bg-teal-100 text-teal-700",
  },
  student: {
    logo: "bg-orange-500",
    active: "bg-orange-500 text-white shadow-lg shadow-orange-900/40",
    banner: "from-orange-500 via-amber-500 to-yellow-500",
    badge: "bg-orange-100 text-orange-700",
    avatar: "bg-orange-100 text-orange-700",
  },
};

// Sidebar menu। যেখানে "to" নেই, সেই page এখনো বানানো হয়নি ("শীঘ্রই" দেখাবে)
export const menus = {
super_admin: [
  { title: "Main", items: [{ label: "Dashboard", icon: "🏠", to: "/super-admin/dashboard" }] },
  {
    title: "User Management",
    items: [
      { label: "All Users", icon: "👥", to: "/super-admin/users" },
      { label: "Admins", icon: "🛡️" },
      { label: "Staff", icon: "🧑‍💼" },
      { label: "Students", icon: "🎓" },
    ],
  },
  { title: "Access Control", items: [{ label: "Roles & Permissions", icon: "🔐" }] },
  { title: "Academics", items: [{ label: "Classes & Subjects", icon: "📚", to: "/admin/classes" }] },
  {
    title: "System",
    items: [
      { label: "School Settings", icon: "⚙️", to: "/super-admin/settings" },
      { label: "Academic Session", icon: "📅", to: "/super-admin/sessions" },
      { label: "System Reports", icon: "📊" },
      { label: "Activity Log", icon: "🕒" },
    ],
  },
],
  admin: [
    { title: "Main", items: [{ label: "Dashboard", icon: "🏠", to: "/admin/dashboard" }] },
    {
      title: "Academic",
      items: [
        { label: "Students", icon: "🎓", to: "/admin/students" },
        { label: "Teachers & Staff", icon: "👩‍🏫", to: "/admin/staff" },
        { label: "Classes & Subjects", icon: "📚", to: "/admin/classes" },
        { label: 'ক্লাস রুটিন',  to: '/admin/routine' },
        { label: 'ঘণ্টার সময়',  to: '/admin/routine-periods' },
    
      ],
    },
    {
      title: "Operations",
      items: [
        { label: "Attendance", icon: "🗓️", to: "/admin/attendance" },
        { label: "Exams & Results", icon: "🏆", to: "/admin/exams" },
        { label: "Fees", icon: "💳", to: "/admin/fees" },
        { label: "Notice Board", icon: "📢", to: "/admin/notices" },
        { label: "ভর্তির আবেদন", icon: "📝", to: "/admin/admissions" },
        { label: "SMS Log", icon: "💬", to: "/admin/sms-logs" },
      ],
    },
  ],
  staff: [
    { title: "Main", items: [{ label: "Dashboard", icon: "🏠", to: "/staff/dashboard" }] },
    {
      title: "Work",
      items: [
        { label: "My Tasks", icon: "📝" },
        { label: "Student Info", icon: "🎓" },
        { label: "Attendance Entry", icon: "🗓️", to: "/staff/attendance" },
        { label: "Marks Entry", icon: "✍️", to: "/staff/marks" },
        { label: "Fee Collection", icon: "💳", to: "/staff/fees" },
        { label: "Notice", icon: "📢", to: "/staff/notices" },
        { label: 'আমার রুটিন',  to: '/staff/routine' },
      ],
    },
    { title: "Account", items: [{ label: "My Profile", icon: "👤" }] },
  ],
  student: [
    { title: "Main", items: [{ label: "Dashboard", icon: "🏠", to: "/student/dashboard" }] },
    {
      title: "Academic",
      items: [
        { label: "Class Routine", icon: "⏰" },
        { label: "Attendance", icon: "🗓️", to: "/student/attendance" },
        { label: "Results", icon: "🏆", to: "/student/results" },
        { label: "Fees", icon: "💳", to: "/student/fees" },
        { label: "Notice", icon: "📢", to: "/student/notices" },
        { label: 'ক্লাস রুটিন',  to: '/student/routine' },
      ],
    },
    { title: "Account", items: [{ label: "My Profile", icon: "👤" }] },
  ],
};