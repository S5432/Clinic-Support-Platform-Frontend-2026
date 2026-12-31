import Dialog from "./Dialog.jsx";
export default function Drawer({ side = "right", ...props }) {
  return <Dialog {...props} tone={`drawer--${side}`} />;
}
