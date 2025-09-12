//app/email/[id]/page.js (Frontend detail page)

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function EmailDetail() {
  const params = useParams();
  const [email, setEmail] = useState(null);
  const [reply, setReply] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchEmail();
  }, []);

  async function fetchEmail() {
    const res = await fetch(`/api/emails/${params.id}`);
    const data = await res.json();
    setEmail(data);
    setCategory(data.category);
  }

  async function handleCategorize() {
    const res = await fetch(`/api/emails/${params.id}/categorize`, { method: 'POST' });
    const { category } = await res.json();
    setCategory(category);
  }

  async function handleSuggestReply() {
    const res = await fetch(`/api/emails/${params.id}/suggest-reply`);
    const { reply } = await res.json();
    setReply(reply);
  }

  if (!email) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">{email.subject}</h1>
      <p><strong>From:</strong> {email.from}</p>
      <p><strong>To:</strong> {email.to}</p>
      <p><strong>Date:</strong> {new Date(email.date).toLocaleString()}</p>
      <p><strong>Category:</strong> {category}</p>
      <div className="my-4" dangerouslySetInnerHTML={{ __html: email.htmlBody || email.textBody }} />
      <div className="flex space-x-4">
        <button onClick={handleCategorize} className="bg-blue-500 text-white p-2">Categorize</button>
        <button onClick={handleSuggestReply} className="bg-green-500 text-white p-2">Suggest Reply</button>
      </div>
      {reply && <div className="mt-4"><strong>Suggested Reply:</strong> <pre>{reply}</pre></div>}
    </div>
  );
}