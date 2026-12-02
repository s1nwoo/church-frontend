import React from 'react';

export default function FieldError({ messages }) {
  if (!messages?.length) return null;
  return <ul className="cs-field-error">{messages.map(message => <li key={message}>{message}</li>)}</ul>;
}
