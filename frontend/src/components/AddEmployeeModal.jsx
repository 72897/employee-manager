import { motion } from "framer-motion";
import { useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";

export default function AddEmployeeModal({ close, refresh }) {

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    position: "",
    salary: "",
    joinedOn: new Date().toLocaleDateString("en-CA")
  });

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await API.post("/", form);
      toast.success("Employee Added");
      refresh();
      close();
    } catch (error) {
      toast.error(error.response?.data?.error || "Could not add employee");
    }
  };

  return (
    <motion.div 
      initial={{opacity:0}}
      animate={{opacity:1}}
      className="fixed inset-0 bg-black/60 flex justify-center items-center"
    >

      <motion.form
        initial={{scale:0.8}}
        animate={{scale:1}}
        className="bg-slate-900 p-6 rounded-xl w-96 max-w-[92vw] space-y-3"
        onSubmit={submitHandler}
      >

        <h2 className="text-white text-xl font-bold">
          Add Employee
        </h2>

        <input className="input" name="name" placeholder="Name" required onChange={handleChange}/>
        <input className="input" name="email" type="email" placeholder="Email" required onChange={handleChange}/>
        <input className="input" name="department" placeholder="Department" required onChange={handleChange}/>
        <input className="input" name="position" placeholder="Position (optional)" onChange={handleChange}/>
        <input className="input" name="joinedOn" type="date" aria-label="Joined on" value={form.joinedOn} required onChange={handleChange}/>
        <input className="input" name="salary" type="number" min="0" placeholder="Salary" required onChange={handleChange}/>

        <div className="flex gap-2">
          <button className="btn-primary">Save</button>
          <button onClick={close} type="button" className="btn-secondary">Cancel</button>
        </div>

      </motion.form>

    </motion.div>
  );
}
