import { createContext, useContext, useMemo, useState } from 'react';
import { candidatePortalService } from '../../../../services/candidatePortalService';

const CandidateAuthContext = createContext(null);

export function CandidateAuthProvider({ children }) {
  const [candidate, setCandidate] = useState(null);

  const value = useMemo(
    () => ({
      candidate,
      isAuthenticated: Boolean(candidate),
      async register(details) {
        const registeredCandidate = await candidatePortalService.registerCandidate(details);
        setCandidate(registeredCandidate);
        return registeredCandidate;
      },
      async login(email) {
        const authenticatedCandidate = await candidatePortalService.authenticateCandidate(email);
        setCandidate(authenticatedCandidate);
        return authenticatedCandidate;
      },
      async updateCandidate(details) {
        const updatedCandidate = await candidatePortalService.updateCandidate(details);
        setCandidate(updatedCandidate);
        return updatedCandidate;
      },
      logout() {
        setCandidate(null);
      },
    }),
    [candidate],
  );

  return (
    <CandidateAuthContext.Provider value={value}>
      {children}
    </CandidateAuthContext.Provider>
  );
}

export function useCandidateAuth() {
  const context = useContext(CandidateAuthContext);
  if (!context) throw new Error('useCandidateAuth must be used within CandidateAuthProvider.');
  return context;
}
