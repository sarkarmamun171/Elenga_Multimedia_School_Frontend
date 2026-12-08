import { NavLink } from "react-router-dom";
import { menus, roleLabels, roleThemes } from "../config/roles";

export default function Sidebar({ role, open, onClose }) {
  const theme = roleThemes[role];
  const sections = menus[role] || [];

  return (
    <>
      {/* Mobile-এ sidebar খোলা থাকলে পেছনের কালো পর্দা */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10">
          <div className={`w-10 h-10 rounded-xl ${theme.logo} grid place-items-center text-xl`}>
            🎓
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Elenga Multimedia</p>
            <p className="text-xs text-slate-400">{roleLabels[role]} Panel</p>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) =>
                  item.to ? (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      end
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                          isActive ? theme.active : "hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      <span className="text-base">{item.icon}</span>
                      {item.label}
                    </NavLink>
                  ) : (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-500 cursor-not-allowed"
                    >
                      <span className="text-base opacity-60">{item.icon}</span>
                      {item.label}
                      <span className="ml-auto text-[10px] bg-white/10 px-2 py-0.5 rounded-full">
                        শীঘ্রই
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-500">
          © 2026 Elenga Multimedia School
        </div>
      </aside>
    </>
  );
}