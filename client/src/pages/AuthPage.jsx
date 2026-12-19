import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const collegeIdPattern = /^AM\.EN\.U4(EEE|ELC)\d{5}$/i;

export default function AuthPage({ onToast }) {
  const { login, register, isLoading, demoEnabled } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ rollNumber: '', password: '' });
  const [error, setError] = useState('');

  const change = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: name === 'rollNumber' ? value.toUpperCase() : value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!collegeIdPattern.test(form.rollNumber)) {
      setError('Use your college ID, for example AM.EN.U4ELC24049.');
      return;
    }
    if (form.password.length < 8) {
      setError('Enter the activation password supplied through the official roster.');
      return;
    }
    try {
      const result = mode === 'login' ? await login(form) : await register(form);
      onToast(result.mode === 'demo' ? 'Preview mode opened — connect the roster API to verify real students.' : 'You’re verified. Welcome to SeniorConnect!', result.mode === 'demo' ? 'info' : 'success');
    } catch (reason) {
      setError(reason.message || 'We could not verify those details.');
    }
  };

  const useDemo = () => {
    setForm({ rollNumber: 'AM.EN.U4ELC24049', password: 'seniorconnect-demo' });
    setMode('login');
    setError('');
  };

  return <main className="auth-page">
    <section className="auth-story">
      <div className="auth-brand"><span className="brand-mark"><span>SC</span></span><span>Senior<span>Connect</span></span></div>
      <div className="auth-story-copy">
        <div className="eyebrow light-eyebrow"><span className="pulse-dot" /> VERIFIED EEE + ELC COMMUNITY</div>
        <h1>One department.<br /><em>Every helpful connection.</em></h1>
        <p>Find seniors who have been there, support juniors who are getting started, and keep the best department knowledge in one trusted place.</p>
      </div>
      <div className="auth-orbit" aria-hidden="true">
        <div className="orbit orbit-outer" /><div className="orbit orbit-inner" /><span className="orbit-core">SC</span>
        <span className="orbit-user orbit-user-one">AN</span><span className="orbit-user orbit-user-two">MI</span><span className="orbit-user orbit-user-three">NV</span><span className="orbit-user orbit-user-four">KD</span>
      </div>
      <div className="auth-trust"><span><Icon name="shield" size={17} /> College-ID verified</span><span><Icon name="people" size={17} /> EEE + ELC together</span></div>
    </section>
    <section className="auth-panel">
      <div className="auth-card">
        <div className="auth-card-heading"><span className="eyebrow">YOUR NETWORK AWAITS</span><h2>{mode === 'login' ? 'Welcome back' : 'Join SeniorConnect'}</h2><p>{mode === 'login' ? 'Sign in with your verified college credentials.' : 'Your branch and batch are confirmed from the college roster.'}</p></div>
        <div className="auth-tabs" role="tablist"><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button></div>
        <form onSubmit={submit} noValidate>
          <label className="field"><span>College ID</span><div className="input-wrap"><Icon name="shield" size={18} /><input name="rollNumber" value={form.rollNumber} onChange={change} placeholder="AM.EN.U4ELC24049" autoCapitalize="characters" autoComplete="username" required /></div><small>Format: AM.EN.U4[EEE/ELC][batch][number]</small></label>
          <label className="field"><span>{mode === 'login' ? 'Password' : 'Roster activation password'}</span><div className="input-wrap"><Icon name="lock" size={18} /><input name="password" type="password" value={form.password} onChange={change} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></div></label>
          {mode === 'login' && <button type="button" className="text-link auth-forgot" onClick={() => onToast('Ask your department administrator to reset your roster activation password.', 'info')}>Forgot password?</button>}
          {error && <div className="form-error"><Icon name="help" size={17} />{error}</div>}
          <button className="primary-button auth-submit" disabled={isLoading}>{isLoading ? 'Verifying your identity…' : mode === 'login' ? 'Enter SeniorConnect' : 'Verify and create account'}<Icon name="arrowRight" size={18} /></button>
        </form>
        {demoEnabled && <div className="demo-callout"><div><Icon name="sparkles" size={18} /><span><strong>Exploring the preview?</strong> Use the sample verified student profile.</span></div><button onClick={useDemo}>Use demo</button></div>}
        <p className="auth-footnote"><Icon name="lock" size={14} /> Your college ID is only used for verification. It is never displayed publicly.</p>
      </div>
    </section>
  </main>;
}
