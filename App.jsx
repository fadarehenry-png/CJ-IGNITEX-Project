import { useState, useEffect } from 'react';
import './App.css';

const getNestedValue = (obj, path) =>
  path.split('.').reduce((acc, key) => acc?.[key], obj);

const Tooltip = ({ summary, details }) => (
  <div className="tooltip-wrapper">
    <span className="tooltip-trigger">{summary} ▾</span>
    <div className="tooltip-box">
      {details.map(({ label, value }) => (
        <div key={label} className="tooltip-row">
          <span className="tooltip-label">{label}</span>
          <span>{value}</span>
        </div>
      ))}
    </div>
  </div>
);

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState('id');
  const [sortAsc, setSortAsc] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const sorted = [...users].sort((a, b) => {
    const valA = getNestedValue(a, sortKey);
    const valB = getNestedValue(b, sortKey);
    if (typeof valA === 'number') return sortAsc ? valA - valB : valB - valA;
    return sortAsc
      ? String(valA ?? '').localeCompare(String(valB ?? ''))
      : String(valB ?? '').localeCompare(String(valA ?? ''));
  });

  const handleSort = (key) => {
    if (key === sortKey) setSortAsc((prev) => !prev);
    else { setSortKey(key); setSortAsc(true); }
  };

  const SortIcon = ({ col }) => sortKey === col ? (sortAsc ? ' ↑' : ' ↓') : ' ↕';

  if (loading) return <p className="status">Loading users...</p>;
  if (error) return <p className="status error">Error: {error}</p>;

  return (
    <div className="wrapper">
      <h2>👥 User Directory</h2>
      <table>
        <thead>
          <tr>
            <th onClick={() => handleSort('id')}>ID <SortIcon col="id" /></th>
            <th onClick={() => handleSort('name')}>Name <SortIcon col="name" /></th>
            <th onClick={() => handleSort('username')}>Username <SortIcon col="username" /></th>
            <th onClick={() => handleSort('email')}>Email <SortIcon col="email" /></th>
            <th onClick={() => handleSort('address.city')}>Address <SortIcon col="address.city" /></th>
            <th>Phone</th>
            <th>Website</th>
            <th onClick={() => handleSort('company.name')}>Company <SortIcon col="company.name" /></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((user) => (
            <tr key={user.id}>
              <td><span className="badge">{user.id}</span></td>
              <td>{user.name}</td>
              <td>@{user.username}</td>
              <td>{user.email}</td>
              <td>
                <Tooltip
                  summary={user.address.city}
                  details={[
                    { label: 'Street', value: user.address.street },
                    { label: 'Suite', value: user.address.suite },
                    { label: 'City', value: user.address.city },
                    { label: 'Zipcode', value: user.address.zipcode },
                  ]}
                />
              </td>
              <td>{user.phone}</td>
              <td>
                <a href={`https://${user.website}`} target="_blank" rel="noreferrer">
                  {user.website}
                </a>
              </td>
              <td>
                <Tooltip
                  summary={user.company.name}
                  details={[
                    { label: 'Catchphrase', value: user.company.catchPhrase },
                    { label: 'Business', value: user.company.bs },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
