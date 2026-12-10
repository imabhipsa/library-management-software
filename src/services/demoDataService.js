import { ref, set, push } from "firebase/database";
import { database } from "../config/firebase";

// Sample demo data for books
const DEMO_BOOKS = [
  {
    accessionNumber: "46161",
    name: "MICRO ECONOMICS",
    authors: ["D.M.MITHANI"],
    place: "MUMBAI",
    publisher: "HIMALAYA PUBLISHING HOUSE",
    edition: "1ST",
    year: 2017,
    preliminaryPages: "VIII",
    totalPages: 184,
    length: 24,
    stockQuantity: 1,
    isbn: "978-81-8488-389-3",
    cost: 145,
    billedNumber: "BILL/2017/46161",
    billedDate: new Date(2017, 0, 1).toISOString(),
    location: "R-32,S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    accessionNumber: "46171",
    name: "MODERN PUBLIC FINANCE THEORY AND POLICY",
    authors: ["D.M. MITHANI"],
    place: "MUMBAI",
    publisher: "HIMALAYA PUBLISHING HOUSE",
    edition: "3rd",
    year: 2019,
    preliminaryPages: "XVI",
    totalPages: 487,
    length: 24.8,
    stockQuantity: 1,
    isbn: "978-93-5299-488-5",
    cost: 598,
    billedNumber: "BILL/2019/46171",
    billedDate: new Date(2019, 0, 1).toISOString(),
    location: "R-32,S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    accessionNumber: "46176",
    name: "MONEY BANKING INTERNATIONAL TRADE AND PUBLIC FINANCE",
    authors: ["D.M. MITHANI"],
    place: "MUMBAI",
    publisher: "HIMALAYA PUBLISHING HOUSE",
    edition: "18th",
    year: 2016,
    preliminaryPages: "XII",
    totalPages: 731,
    length: 27.8,
    stockQuantity: 1,
    isbn: "978-93-5142-991-3",
    cost: 625,
    billedNumber: "BILL/2016/46176",
    billedDate: new Date(2016, 0, 1).toISOString(),
    location: "R-32,S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    accessionNumber: "46182",
    name: "PUBLIC FINANCE THEORY AND PRACTICE",
    authors: ["RICHARD A. MUSGRAVE", "PEGGY B. MUSGRAVE"],
    place: "CHENNAI",
    publisher: "MC GRAW HILL EDUCATION (INDIA) LTD",
    edition: "19th",
    year: 2017,
    preliminaryPages: "XX",
    totalPages: 627,
    length: 22.8,
    stockQuantity: 1,
    isbn: "978-0-07-059693-1",
    cost: 550,
    billedNumber: "BILL/2017/46182",
    billedDate: new Date(2017, 0, 1).toISOString(),
    location: "R-32,S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    accessionNumber: "46186",
    name: "PUBLIC FINANCE",
    authors: ["H.L. BHATIA"],
    place: "DELHI",
    publisher: "VIKAS PUBLISHING HOUSE PVT LTD",
    edition: "29th",
    year: 2018,
    preliminaryPages: "XIII",
    totalPages: 594,
    length: 24,
    stockQuantity: 1,
    isbn: "978-93-5271-850-4",
    cost: 550,
    billedNumber: "BILL/2018/46186",
    billedDate: new Date(2018, 0, 1).toISOString(),
    location: "R-31,S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    accessionNumber: "46188",
    name: "THE INDIAN FINANCIAL SYSTEM AND DEVELOPMENT",
    authors: ["VASANT DESAI"],
    place: "MUMBAI",
    publisher: "HIMALAYA PUBLISHIG HOUSE",
    edition: "4th",
    year: 2019,
    preliminaryPages: "XVI",
    totalPages: 706,
    length: 28,
    stockQuantity: 1,
    isbn: "978-93-5262-590-1",
    cost: 798,
    billedNumber: "BILL/2019/46188",
    billedDate: new Date(2019, 0, 1).toISOString(),
    location: "R-32, S-1",
    status: "available",
    available: true,
    borrowedCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Sample demo data for bookcases
const DEMO_BOOKCASES = [
  {
    name: "Economics Section R-31",
    location: "First Floor",
    capacity: 150,
    status: "Active",
    description: "Economics and Finance books - Row 31",
    currentOccupancy: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    name: "Economics Section R-32",
    location: "First Floor",
    capacity: 200,
    status: "Active",
    description: "Economics and Finance books - Row 32",
    currentOccupancy: 78,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const importDemoData = async () => {
  try {
    const booksRef = ref(database, "books");
    const bookcasesRef = ref(database, "bookcases");

    // Import demo books
    for (const book of DEMO_BOOKS) {
      const newBookRef = push(booksRef);
      await set(newBookRef, book);
    }

    // Import demo bookcases
    for (const bookcase of DEMO_BOOKCASES) {
      const newBookcaseRef = push(bookcasesRef);
      await set(newBookcaseRef, bookcase);
    }

    console.log("Demo data imported successfully!");
    return { success: true, message: "Demo data imported successfully!" };
  } catch (error) {
    console.error("Error importing demo data:", error);
    return { success: false, message: error.message };
  }
};
