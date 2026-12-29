import { Component, type ReactNode } from 'react';

/* what is inside could not be drawn: something else stands there, and the rest of the screen stays */
export class Safe extends Component<{ children: ReactNode; instead?: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.instead : this.props.children; }
}
