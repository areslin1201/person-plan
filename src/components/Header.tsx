import React from "react";
import { LayoutDashboard } from "lucide-react";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <LayoutDashboard size={24} className="text-primary" />
        <h1 className="font-bold text-lg">AI Task Manager</h1>
      </div>
      <div className={styles.nav}>{/* 未來可以添加其他頁面或功能的按鈕 */}</div>
    </header>
  );
}
