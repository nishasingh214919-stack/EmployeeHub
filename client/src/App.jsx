
import { useEffect, useState } from "react";
import socket from "./socket";
import { LuLayoutDashboard } from "react-icons/lu";
import { FaRegUser } from "react-icons/fa";
import { MdOutlineListAlt } from "react-icons/md";
import { IoSettingsOutline } from "react-icons/io5";
import { LuCircleCheckBig } from "react-icons/lu";
import { MdPersonAddAlt } from "react-icons/md";
import { FiEdit3 } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [editEmployee, setEditEmployee] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [deleteEmployee, setDeleteEmployee] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 3;
  

useEffect(() => {
  // Connection event
  const handleConnect = () => {
    console.log("Connected:", socket.id);
  };

  // Disconnect event
  const handleDisconnect = () => {
    console.log("Disconnected");
  };

  // Add Employee event
  const handleEmployeeAdded = (employee) => {
    console.log("New employee received:", employee);

    setEmployees((prevEmployees) => [
      employee,
      ...prevEmployees
    ]);
  };

  // Update Employee event
  // const handleEmployeeUpdated = (updatedEmployee) => {
  //   console.log("Employee updated:", updatedEmployee);

  //   setEmployees((prevEmployees) =>
  //     prevEmployees.map((employee) =>
  //       employee.id === updatedEmployee.id
  //         ? updatedEmployee
  //         : employee
  //     )
  //   );
  // };

  // Delete Employee event
  // const handleEmployeeDeleted = (deletedEmployeeId) => {
  //   console.log("Employee deleted:", deletedEmployeeId);

  //   setEmployees((prevEmployees) =>
  //     prevEmployees.filter(
  //       (employee) => employee.id !== deletedEmployeeId
  //     )
  //   );
  // };

  // Register event listeners
  socket.on("connect", handleConnect);
  socket.on("disconnect", handleDisconnect);
  socket.on("employee-added", handleEmployeeAdded);
  // socket.on("employee-updated", handleEmployeeUpdated);
  // socket.on("employee-deleted", handleEmployeeDeleted);

  // Cleanup function
  return () => {
    socket.off("connect", handleConnect);
    socket.off("disconnect", handleDisconnect);
    socket.off("employee-added", handleEmployeeAdded);
    // socket.off("employee-updated", handleEmployeeUpdated);
    // socket.off("employee-deleted", handleEmployeeDeleted);
  };

}, []);


  useEffect(() => {
    fetchEmployees();
  }, []);


  const fetchEmployees = async () => {
    try {
      // const response = await axios.get('http://localhost:5000/api/employees');
      const response = await axios.get(`${API_URL}/api/employees`);

      // console.log(response.data)
      setEmployees(response.data)
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  }

  const filteredEmployees = employees.filter((emp) => {
    return (
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })


  const handleAddEmployee = async () => {
    try {
      // Validate form fields
      if (!name.trim() || !department.trim()) {
        alert("Please enter name and department");
        return;
      }

      // POST API call
      const response = await axios.post(
        `${API_URL}/api/employees`,
        // "http://localhost:5000/api/employees",
        {
          name: name,
          department: department,
        }
      );

      console.log("Employee added:", response.data);

      // Refresh employee list
      // await fetchEmployees();

      // Clear form fields
      setName("");
      setDepartment("");

      // Close modal
      setShowForm(false);

    } catch (error) {
      console.error("Error adding employee:", error);
      alert(error.response?.data?.message || "Failed to add employee");
    }
  };


  const handleUpdateEmployee = async () => {
    try {
      // Validate fields
      if (!editName.trim() || !editDepartment.trim()) {
        alert("Please enter name and department");
        return;
      }

      // PUT API call
      const response = await axios.put(
        // `http://localhost:5000/api/employees/${editEmployee.id}`,
        `${API_URL}/api/employees/${editEmployee.id}`,
        {
          name: editName,
          department: editDepartment,
        }
      );

      console.log("Employee updated:", response.data);

      // Refresh employee list
      // await fetchEmployees();

      // Close edit modal
      setEditEmployee(null);

      // Clear fields
      setEditName("");
      setEditDepartment("");

    } catch (error) {
      console.error("Error updating employee:", error);
      alert(error.response?.data?.message || "Failed to update employee");
    }
  };

  const handleDeleteEmployee = async () => {
    try {
      const response = await axios.delete(
        // `http://localhost:5000/api/employees/${deleteEmployee.id}`
        `${API_URL}/api/employees/${deleteEmployee.id}`
      );

      console.log("Employee deleted:", response.data);

      // Refresh employee list
      // await fetchEmployees();

      // Close confirmation modal
      setDeleteEmployee(null);

    } catch (error) {
      console.error("Error deleting employee:", error);
      alert(error.response?.data?.message || "Failed to delete employee");
    }
  };
  // for pagination 

  const indexOfLastEmployee = currentPage * employeesPerPage;

  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;

  const currentEmployees = filteredEmployees.slice(
    indexOfFirstEmployee,
    indexOfLastEmployee
  );

  const totalPages = Math.ceil(
    filteredEmployees.length / employeesPerPage
  );


  const menuItems = [
    { icon: <LuLayoutDashboard />, label: "Dashboard" },
    { icon: <FaRegUser />, label: "Employees" },
    { icon: <MdOutlineListAlt />, label: "Departments" },
    { icon: <IoSettingsOutline />, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-[#263C39]">

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between bg-white p-4 border-b border-gray-100">
        <h1 className="text-xl font-bold text-[#168779]">
          EmployeeHub
        </h1>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl"
        >
          ☰
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 p-6 transform transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}>

          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-2xl font-bold text-[#168779]">
                EmployeeHub
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                People Management
              </p>
            </div>

            <button
              onClick={() => setMenuOpen(false)}
              className="md:hidden text-xl cursor-pointer"
            >
              <IoClose className="text-lg" />
            </button>
          </div>

          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <button
                key={item.label}
                onClick={() => setMenuOpen(false)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition ${index === 0
                  ? "bg-[#E5F2EF] text-[#168779] font-semibold"
                  : "text-gray-500 hover:bg-gray-50"
                  }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="absolute bottom-6 left-6 right-6 bg-[#F4F6F5] rounded-xl p-4">
            <p className="font-semibold text-sm">EmployeeHub</p>
            <p className="text-xs text-gray-400 mt-1">
              Employee Management System
            </p>
          </div>
        </aside>

        {/* Mobile overlay */}
        {menuOpen && (
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/30 z-30 md:hidden"
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6">

          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-gray-400 mb-2">
                Overview / Dashboard
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold">
                Good morning 👋
              </h2>

              <p className="text-gray-400 mt-2 text-sm">
                Here's what's happening with your team today.
              </p>
            </div>

            <button className="bg-[#168779] hover:bg-[#116F64] text-white px-5 py-3 rounded-xl font-medium shadow-sm transition flex justify-center items-center cursor-pointer" onClick={() => setShowForm(true)}>
              <MdPersonAddAlt className="me-1 text-xl" />
              Add Employee
            </button>

          </div>

          {/* Add Employee Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

              <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">

                {/* Modal Header */}
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Add New Employee
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">
                      Enter employee details below
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="text-gray-400 hover:text-red-500 text-xl cursor-pointer"
                  >
                    <IoClose />
                  </button>
                </div>

                {/* Form Fields */}
                <div className="space-y-5">

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Employee Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter employee name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#168779]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department
                    </label>
                    <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#168779]"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}>
                      <option value="">Select department</option>
                      <option>Frontend</option>
                      <option>Backend</option>
                      <option>HR</option>
                      <option>Design</option>
                      <option>QA</option>
                    </select>
                  </div>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-gray-100">

                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleAddEmployee}
                    className="px-5 py-3 rounded-xl bg-[#168779] text-white text-sm font-medium hover:bg-[#116F64] cursor-pointer"
                  >
                    Save Employee
                  </button>

                </div>

              </div>
            </div>
          )}

          {/* Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">

            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500 font-semibold">Total Employees</p>
                <span className="bg-[#E5F2EF] text-[#168779] p-3 rounded-xl">
                  <FaRegUser className="text-lg" />
                </span>
              </div>
              <h3 className="text-3xl font-bold mt-4">{employees.length}</h3>
              <p className="text-xs text-gray-400 mt-2">
                Registered employees
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500 font-semibold">Departments</p>
                <span className="bg-[#F8EFE2] text-[#B9823E] p-3 rounded-xl">
                  <MdOutlineListAlt className="text-lg" />
                </span>
              </div>
              <h3 className="text-3xl font-bold mt-4">--</h3>
              <p className="text-xs text-gray-400 mt-2">
                Available departments
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 sm:col-span-2 lg:col-span-1">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500 font-semibold">System Status</p>
                <span className="bg-[#E5F2EF] text-[#168779] p-3 rounded-xl">
                  <LuCircleCheckBig className="text-lg" />

                </span>
              </div>
              <h3 className="text-2xl font-bold mt-4">Connected</h3>
              <p className="text-xs text-gray-400 mt-2">
                Employee management system
              </p>
            </div>

          </section>

          {/* Employee Table */}
          <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold">
                  Employee Directory
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Manage your team members
                </p>
              </div>

              <div className="relative w-full sm:w-64">

                <input
                  type="text"
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}

                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm outline-none focus:border-[#168779] focus:ring-2 focus:ring-[#168779]/10"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 text-lg cursor-pointer"
                    title="Clear search"
                  >
                    <IoClose />
                  </button>
                )}

              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left">
                <thead>
                  <tr className="bg-[#F7F9F8] text-gray-500 text-sm">
                    <th className="p-4 rounded-l-xl">ID</th>
                    <th className="p-4">Employee Name</th>
                    <th className="p-4">Department</th>
                    <th className="p-4 rounded-r-xl">Actions</th>
                  </tr>


                </thead>

                <tbody>
                  {
                    filteredEmployees.length > 0 ? (
                      currentEmployees.map((empdata) => {
                        return (
                          <tr className=" text-gray-500 text-sm  border-b border-gray-100" key={empdata.id}>
                            <td className="px-4 py-2 font-normal text-gray-800 rounded-l-xl" >{empdata.id}</td>
                            <td className="px-4 py-2 font-normal text-gray-800">{empdata.name}</td>
                            <td className="px-4 py-2 font-normal text-gray-800">{empdata.department}</td>
                            <td className="px-4 py-2 font-normal text-gray-800 rounded-r-xl">
                              <button className="bg-green-50 rounded rounded-sm p-2" onClick={() => {
                                setEditEmployee(empdata);
                                setEditName(empdata.name);
                                setEditDepartment(empdata.department);
                              }}><FiEdit3 className="text-green-500 text-sm cursor-pointer" /></button>
                              <button className="bg-red-50 rounded rounded-sm p-2 ms-4" onClick={() => setDeleteEmployee(empdata)}
                              ><FaRegTrashAlt className="text-red-500 text-sm cursor-pointer" /></button>
                            </td>
                          </tr>
                        )
                      })
                    ) :

                      <tr>
                        <td colSpan="4" className="p-12 text-center text-gray-400 text-sm">
                          No Employees
                        </td>
                      </tr>
                  }

                </tbody>

              </table>

              {/* Pagination */}
              <div className="flex justify-between items-center mt-6">

                {/* Showing Records */}
                <p className="text-sm text-gray-500">
                  Showing {filteredEmployees.length === 0 ? 0 : indexOfFirstEmployee + 1}
                  {" - "}
                  {Math.min(indexOfLastEmployee, filteredEmployees.length)}
                  {" of "}
                  {filteredEmployees.length} employees
                </p>

                {/* Pagination Buttons */}
                <div className="flex items-center gap-2">

                  {/* Previous Button */}
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm cursor-pointer disabled:opacity-40 disabled:cursor-none
"
                  >
                    Previous
                  </button>

                  {/* Page Numbers */}
                  {Array.from({ length: totalPages }, (_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentPage(index + 1)}
                      className={`px-3 py-2 rounded-lg text-sm cursor-pointer ${currentPage === index + 1
                        ? "bg-[#168779] text-white"
                        : "border border-gray-200 text-gray-600"
                        }`}
                    >
                      {index + 1}
                    </button>
                  ))}

                  {/* Next Button */}
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm cursor-pointer disabled:opacity-40 disabled:cursor-none"
                  >
                    Next
                  </button>

                </div>
                {/* Edit Employee Modal */}
                {editEmployee && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">

                      {/* Modal Header */}
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h2 className="text-xl font-bold text-gray-800">
                            Edit Employee
                          </h2>
                          <p className="text-sm text-gray-400 mt-1">
                            Update employee details below
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditEmployee(null)}
                          className="text-gray-400 hover:text-red-500 text-xl cursor-pointer"
                        >
                          <IoClose />
                        </button>
                      </div>

                      {/* Form Fields */}
                      <div className="space-y-5">

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Employee Name
                          </label>

                          <input
                            type="text"
                            placeholder="Enter employee name"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#168779]"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Department
                          </label>

                          <select
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#168779]"
                            value={editDepartment}
                            onChange={(e) => setEditDepartment(e.target.value)}
                          >
                            <option value="">Select department</option>
                            <option>Frontend</option>
                            <option>Backend</option>
                            <option>HR</option>
                            <option>Design</option>
                            <option>QA</option>
                          </select>
                        </div>

                      </div>

                      {/* Modal Footer */}
                      <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-gray-100">

                        <button
                          type="button"
                          onClick={() => setEditEmployee(null)}
                          className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          className="px-5 py-3 rounded-xl bg-[#168779] text-white text-sm font-medium hover:bg-[#116F64]"
                          onClick={(e) => handleUpdateEmployee()}
                        >
                          Update Employee
                        </button>

                      </div>

                    </div>
                  </div>
                )}
              </div>
              {/* Delete Confirmation Modal */}
              {deleteEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

                  <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">

                    {/* Modal Content */}
                    <div className="text-center">

                      <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-red-50 mb-4">
                        <FaRegTrashAlt className="text-red-500 text-xl cursor-pointer" />
                      </div>

                      <h2 className="text-xl font-bold text-gray-800">
                        Delete Employee?
                      </h2>

                      <p className="text-sm text-gray-500 mt-2">
                        Are you sure you want to delete this employee?
                        This action cannot be undone.
                      </p>

                    </div>

                    {/* Modal Actions */}
                    <div className="flex justify-center gap-3 mt-7">

                      <button
                        type="button"
                        onClick={() => setDeleteEmployee(null)}
                        className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        className="px-5 py-3 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 cursor-pointer"
                        onClick={handleDeleteEmployee}
                      >
                        Delete Employee
                      </button>

                    </div>

                  </div>
                </div>
              )}
            </div>


          </section>

          <p className="text-center text-xs text-gray-400 mt-8">
            © 2026 EmployeeHub. All rights reserved.
          </p>

        </main>
      </div>

    </div>
  );
}

export default App;
