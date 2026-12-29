export default function Field({ label, ...props }) {
  return (
    <label className="block text-sm text-gray-300">
      {label}
      <input className="input mt-1" {...props} />
    </label>
  );
}
