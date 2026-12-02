import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api';

const emptyForm = { amount: '', description: '', expense_date: '' };

export default function Dashboard() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const [exp, sum] = await Promise.all([
        api.get('/expenses', { params }),
        api.get('/expenses/summary'),
      ]);
      setExpenses(exp.data);
      setSummary([...sum.data].reverse());
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      } else {
        setError('Could not load data');
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [from, to]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await api.put(`/expenses/${editId}`, form);
      } else {
        await api.post('/expenses', form);
      }
      setForm(emptyForm);
      setEditId(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const startEdit = (exp) => {
    setEditId(exp.id);
    setForm({
      amount: exp.amount,
      description: exp.description || '',
      expense_date: exp.expense_date,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    await api.delete(`/expenses/${id}`);
    loadData();
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="container">
      <div className="card row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Hi, {localStorage.getItem('userName')}</h2>
        <button className="grey" onClick={logout}>Logout</button>
      </div>

      <div className="card">
        <h3>{editId ? 'Edit expense' : 'Add expense'}</h3>
        <form onSubmit={handleSubmit}>
          <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={handleChange} required />
          <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
          <input name="expense_date" type="date" value={form.expense_date} onChange={handleChange} required />
          {error && <p className="error">{error}</p>}
          <div className="row">
            <button type="submit">{editId ? 'Update' : 'Add'}</button>
            {editId && (
              <button type="button" className="grey" onClick={() => { setEditId(null); setForm(emptyForm); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Monthly totals</h3>
        {summary.length === 0 ? (
          <p>No data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={summary}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3>Expenses (total: {total.toFixed(2)})</h3>
        <div className="row">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Description</th><th>Amount</th><th></th></tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{e.expense_date}</td>
                <td>{e.description}</td>
                <td>{Number(e.amount).toFixed(2)}</td>
                <td>
                  <button onClick={() => startEdit(e)}>Edit</button>{' '}
                  <button className="red" onClick={() => handleDelete(e.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {expenses.length === 0 && <p>No expenses found.</p>}
      </div>
    </div>
  );
}