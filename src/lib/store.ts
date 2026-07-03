// A lightweight global state object. 
// We use a mutable object rather than a React state/Zustand store 
// because we need to read it inside R3F's useFrame at 60fps without triggering re-renders.

type Section = 'hero' | 'home' | 'about' | 'projects' | 'skills' | 'education' | 'hackathons' | 'profile' | 'contact';

export const globalState = {
  scrollProgress: 0,
  activeMissionHover: false,
  inContactSection: false,
  currentSection: 'hero' as Section,
};
