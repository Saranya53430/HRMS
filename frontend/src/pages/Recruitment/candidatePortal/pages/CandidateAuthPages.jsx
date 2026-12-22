import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, ErrorMessage, Input } from '../../../../components/common';
import { useCandidateAuth } from '../auth/CandidateAuthContext';

export function CandidateLoginPage() {
  const [email, setEmail] = useState('aarav.kumar@example.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useCandidateAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!password) {
      setError('Password is required.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email);
      const destination = location.state?.from || '/candidate/dashboard';
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold">Candidate login</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in to manage applications and interviews.</p>
        {error && <div className="mt-4"><ErrorMessage title="Sign-in failed" message={error} /></div>}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input id="candidate-login-email" name="email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <Input id="candidate-login-password" name="password" label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">New candidate? <Link className="font-medium text-indigo-600" to="/candidate/register">Create an account</Link></p>
      </div>
    </div>
  );
}

export function CandidateRegisterPage() {
  const [details, setDetails] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { register } = useCandidateAuth();
  const navigate = useNavigate();

  const setField = (field) => (event) => setDetails((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!details.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!details.email.trim()) nextErrors.email = 'Email is required.';
    if (!details.phone.trim()) nextErrors.phone = 'Phone is required.';
    if (!details.password) nextErrors.password = 'Password is required.';
    if (details.password !== details.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      await register(details);
      navigate('/candidate/dashboard', { replace: true });
    } catch (registrationError) {
      setErrors({ form: registrationError.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-bold">Create candidate account</h1>
        {errors.form && <div className="mt-4"><ErrorMessage title="Registration failed" message={errors.form} /></div>}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input id="candidate-register-name" name="fullName" label="Full name" value={details.fullName} onChange={setField('fullName')} error={errors.fullName} required />
          <Input id="candidate-register-email" name="email" label="Email" type="email" value={details.email} onChange={setField('email')} error={errors.email} required />
          <Input id="candidate-register-phone" name="phone" label="Phone" type="tel" value={details.phone} onChange={setField('phone')} error={errors.phone} required />
          <Input id="candidate-register-password" name="password" label="Password" type="password" value={details.password} onChange={setField('password')} error={errors.password} required />
          <Input id="candidate-register-confirm-password" name="confirmPassword" label="Confirm password" type="password" value={details.confirmPassword} onChange={setField('confirmPassword')} error={errors.confirmPassword} required />
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Creating account...' : 'Create account'}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">Already registered? <Link className="font-medium text-indigo-600" to="/candidate/login">Sign in</Link></p>
      </div>
    </div>
  );
}
