import { createElement } from "react";
export default function Card({
  as: Component = "div",
  children,
  className = "",
  ...props
}) {
  return createElement(Component, { className, ...props }, children);
}
