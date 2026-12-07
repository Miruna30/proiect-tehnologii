import mysql from "mysql2/promise";

// Pool-ul refolosește conexiuni, în loc să deschidă una la fiecare cerere
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "autojurnal",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "autojurnal",
  charset: "utf8mb4",
  // coloana DATE vine ca text "2026-12-05", exact formatul din formular,
  // nu ca obiect Date (care s-ar putea muta cu o zi din cauza fusului orar)
  dateStrings: ["DATE"],
  waitForConnections: true,
  connectionLimit: 10,
});
