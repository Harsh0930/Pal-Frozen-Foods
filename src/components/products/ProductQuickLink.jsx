import React from 'react';

export default function ProductQuickLink({ product, onOpen, children, ...props }) {
  return <a {...props} href={product.path} onClick={(event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen(product);
  }}>{children}</a>;
}
