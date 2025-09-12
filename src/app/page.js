'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [emails, setEmails] = useState([]);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    fetchEmails();
  }, [filters]);

  async function fetchEmails() {
    const params = new URLSearchParams(filters);
    const res = await fetch(`/api/emails?${params}`);
    const data = await res.json();
    setEmails(data);
  }

  function handleFilterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <div className="container mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-semibold text-black mb-6">Email Dashboard</h1>
      
      {/* Filter Section */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            name="q"
            onChange={handleFilterChange}
            placeholder="Search emails..."
            className="border border-gray-300 rounded-md text-black p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            name="accountId"
            onChange={handleFilterChange}
            className="border border-gray-300 rounded-md text-black p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Accounts</option>
            <option value="gmail">Gmail</option>
            <option value="outlook">Outlook</option>
          </select>
          <select
            name="folder"
            onChange={handleFilterChange}
            className="border border-gray-300 rounded-md text-black p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Folders</option>
            <option value="INBOX">INBOX</option>
          </select>
          <select
            name="category"
            onChange={handleFilterChange}
            className="border border-gray-300 rounded-md text-black p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            <option value="Interested">Interested</option>
            <option value="Meeting Booked">Meeting Booked</option>
            <option value="Not Interested">Not Interested</option>
            <option value="Spam">Spam</option>
            <option value="Out of Office">Out of Office</option>
          </select>
        </div>
      </div>

      {/* Email Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left text-sm font-medium text-black">Subject</th>
              <th className="p-3 text-left text-sm font-medium text-black">From</th>
              <th className="p-3 text-left text-sm font-medium text-black">Date</th>
              <th className="p-3 text-left text-sm font-medium text-black">Category</th>
            </tr>
          </thead>
          <tbody>
            {emails.map(email => (
              <tr key={email.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-3 border-t border-gray-200">
                  <Link href={`/email/${email.id}`} className="text-blue-600 hover:underline">
                    {email.subject}
                  </Link>
                </td>
                <td className="p-3 border-t border-gray-200 text-black">{email.from}</td>
                <td className="p-3 border-t border-gray-200 text-black">
                  {new Date(email.date).toLocaleString()}
                </td>
                <td className="p-3 border-t border-gray-200 text-black">{email.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}