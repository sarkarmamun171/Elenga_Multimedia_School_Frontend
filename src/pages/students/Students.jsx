
import { useEffect, useState } from "react";
import axios from "axios";

function Students() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [showView, setShowView] = useState(false);

    const [editingStudent, setEditingStudent] = useState(null);
    const [viewingStudent, setViewingStudent] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        class_name: "",
        roll_number: "",
    });

    // =========================
    // API URL
    // =========================

    const API_URL = import.meta.env.VITE_API_URL;

    // =========================
    // GET Students
    // =========================

    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_URL}/students`,
                {
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            setStudents(response.data.data);

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.message ||
                "Failed to load students."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // =========================
    // Input Change
    // =========================

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // =========================
    // Reset Form
    // =========================

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            phone: "",
            class_name: "",
            roll_number: "",
        });

        setEditingStudent(null);
    };

    // =========================
    // Open Add Form
    // =========================

    const handleAddStudent = () => {
        resetForm();

        setError("");
        setShowForm(true);
        setShowView(false);
    };

    // =========================
    // Open Edit Form
    // =========================

    const handleEdit = (student) => {
        setEditingStudent(student);

        setFormData({
            name: student.name || "",
            email: student.email || "",
            phone: student.phone || "",
            class_name: student.class_name || "",
            roll_number: student.roll_number || "",
        });

        setError("");
        setShowForm(true);
        setShowView(false);
    };

    // =========================
    // View Student
    // =========================

    const handleView = async (student) => {
        try {
            setError("");

            const response = await axios.get(
                `${API_URL}/students/${student.id}`,
                {
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            setViewingStudent(response.data.data);

            setShowView(true);
            setShowForm(false);

        } catch (error) {
            console.error("View student error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to load student details."
            );
        }
    };

    // =========================
    // Create / Update Student
    // =========================

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");

            if (editingStudent) {

                // =========================
                // UPDATE
                // =========================

                const response = await axios.put(
                    `${API_URL}/students/${editingStudent.id}`,
                    formData,
                    {
                        headers: {
                            Accept: "application/json",
                            "Content-Type": "application/json",
                        },
                    }
                );

                console.log(
                    "Student updated:",
                    response.data
                );

            } else {

                // =========================
                // CREATE
                // =========================

                const response = await axios.post(
                    `${API_URL}/students`,
                    formData,
                    {
                        headers: {
                            Accept: "application/json",
                            "Content-Type": "application/json",
                        },
                    }
                );

                console.log(
                    "Student created:",
                    response.data
                );
            }

            // Reset

            resetForm();

            setShowForm(false);

            // Refresh students

            await fetchStudents();

        } catch (error) {

            console.error(
                "Create/Update student error:",
                error
            );

            // Laravel validation errors

            if (error.response?.data?.errors) {

                console.log(
                    "Validation Errors:",
                    error.response.data.errors
                );
            }

            setError(
                error.response?.data?.message ||
                "Something went wrong."
            );
        }
    };

    // =========================
    // Delete Student
    // =========================

    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setError("");

            const response = await axios.delete(
                `${API_URL}/students/${id}`,
                {
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            console.log(
                "Student deleted:",
                response.data
            );

            await fetchStudents();

        } catch (error) {

            console.error(
                "Delete student error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to delete student."
            );
        }
    };

    // =========================
    // Close Form
    // =========================

    const handleCloseForm = () => {
        setShowForm(false);
        resetForm();
    };

    // =========================
    // Close View
    // =========================

    const handleCloseView = () => {
        setShowView(false);
        setViewingStudent(null);
    };

    // =========================
    // JSX
    // =========================

    return (
        <div>

            {/* =========================
                Header
            ========================= */}

            <div className="flex justify-between items-center mb-6">

                <div>

                    <h1 className="text-3xl font-bold">
                        Students
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage All Students
                    </p>

                </div>

                <button
                    onClick={handleAddStudent}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                >
                    + Add Student
                </button>

            </div>


            {/* =========================
                Error
            ========================= */}

            {error && (

                <div className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-red-700">

                    {error}

                </div>

            )}


            {/* =========================
                Student Form
            ========================= */}

            {showForm && (

                <div className="bg-white rounded-lg shadow p-6 mb-6">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-semibold">

                            {editingStudent
                                ? "Edit Student"
                                : "Add New Student"
                            }

                        </h2>

                        <button
                            onClick={handleCloseForm}
                            className="text-gray-500 hover:text-red-500 text-xl"
                        >
                            ✕
                        </button>

                    </div>


                    <form onSubmit={handleSubmit}>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Name */}

                            <div>

                                <label className="block text-sm font-medium mb-1">
                                    Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="Enter student name"
                                    required
                                />

                            </div>


                            {/* Email */}

                            <div>

                                <label className="block text-sm font-medium mb-1">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="Enter email"
                                />

                            </div>


                            {/* Phone */}

                            <div>

                                <label className="block text-sm font-medium mb-1">
                                    Phone
                                </label>

                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="Enter phone number"
                                />

                            </div>


                            {/* Class */}

                            <div>

                                <label className="block text-sm font-medium mb-1">
                                    Class
                                </label>

                                <input
                                    type="text"
                                    name="class_name"
                                    value={formData.class_name}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="Example: Class 6"
                                    required
                                />

                            </div>


                            {/* Roll Number */}

                            <div>

                                <label className="block text-sm font-medium mb-1">
                                    Roll Number
                                </label>

                                <input
                                    type="text"
                                    name="roll_number"
                                    value={formData.roll_number}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-4 py-2"
                                    placeholder="Enter roll number"
                                />

                            </div>

                        </div>


                        {/* Buttons */}

                        <div className="flex justify-end gap-3 mt-6">

                            <button
                                type="button"
                                onClick={handleCloseForm}
                                className="px-5 py-2 rounded-lg border hover:bg-gray-100"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                            >

                                {editingStudent
                                    ? "Update Student"
                                    : "Save Student"
                                }

                            </button>

                        </div>

                    </form>

                </div>

            )}


            {/* =========================
                View Student
            ========================= */}

            {showView && viewingStudent && (

                <div className="bg-white rounded-lg shadow p-6 mb-6">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-semibold">
                            Student Details
                        </h2>

                        <button
                            onClick={handleCloseView}
                            className="text-gray-500 hover:text-red-500 text-xl"
                        >
                            ✕
                        </button>

                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <p className="text-sm text-gray-500">
                                ID
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.id}
                            </p>
                        </div>


                        <div>
                            <p className="text-sm text-gray-500">
                                Name
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.name}
                            </p>
                        </div>


                        <div>
                            <p className="text-sm text-gray-500">
                                Email
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.email || "-"}
                            </p>
                        </div>


                        <div>
                            <p className="text-sm text-gray-500">
                                Phone
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.phone || "-"}
                            </p>
                        </div>


                        <div>
                            <p className="text-sm text-gray-500">
                                Class
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.class_name}
                            </p>
                        </div>


                        <div>
                            <p className="text-sm text-gray-500">
                                Roll Number
                            </p>

                            <p className="font-semibold">
                                {viewingStudent.roll_number || "-"}
                            </p>
                        </div>

                    </div>

                </div>

            )}


            {/* =========================
                Student Table
            ========================= */}

            <div className="bg-white rounded-lg shadow overflow-x-auto">

                <table className="w-full">

                    <thead className="bg-gray-100">

                        <tr>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                ID
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Name
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Email
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Class
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Roll Number
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Phone
                            </th>

                            <th className="px-6 py-3 text-left text-sm font-semibold">
                                Action
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {/* Loading */}

                        {loading && (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="px-6 py-8 text-center text-gray-500"
                                >
                                    Loading students...
                                </td>

                            </tr>

                        )}


                        {/* Students */}

                        {!loading &&
                            students.map((student) => (

                                <tr
                                    key={student.id}
                                    className="border-t hover:bg-gray-50"
                                >

                                    <td className="px-6 py-4 text-sm">
                                        {student.id}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {student.name}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {student.email || "-"}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {student.class_name}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {student.roll_number || "-"}
                                    </td>

                                    <td className="px-6 py-4 text-sm">
                                        {student.phone || "-"}
                                    </td>

                                    <td className="px-6 py-4 text-sm whitespace-nowrap">

                                        {/* View */}

                                        <button
                                            onClick={() =>
                                                handleView(student)
                                            }
                                            className="mr-2 rounded bg-green-500 px-3 py-1 text-white hover:bg-green-600"
                                        >
                                            View
                                        </button>


                                        {/* Edit */}

                                        <button
                                            onClick={() =>
                                                handleEdit(student)
                                            }
                                            className="mr-2 rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
                                        >
                                            Edit
                                        </button>


                                        {/* Delete */}

                                        <button
                                            onClick={() =>
                                                handleDelete(student.id)
                                            }
                                            className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-600"
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))}


                        {/* Empty */}

                        {!loading &&
                            students.length === 0 &&
                            !error && (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="px-6 py-8 text-center text-gray-500"
                                    >
                                        No students found.
                                    </td>

                                </tr>

                            )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default Students;

