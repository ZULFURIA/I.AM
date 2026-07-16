import React from 'react';
import { STYLES } from '../utils/styles.js';

export const Field = ({ label, children }) => (
  <label style={STYLES.field}>
    {label}
    {children}
  </label>
);
