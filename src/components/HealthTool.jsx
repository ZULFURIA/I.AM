import React, { useState } from 'react';
import { UI, HEALTH, COLORS } from '../constants/index.js';
import { Field } from './Field.jsx';
import { inputStyle } from '../utils/styles.js';
import { validate } from '../utils/validation.js';

export function HealthTool({ config }) {
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState('female');
  const [activity, setActivity] = useState(1.2);
  const bmi = weight / ((height / 100) ** 2);
  const category = bmi < HEALTH.BMI_UNDERWEIGHT ? 'Underweight' : bmi < HEALTH.BMI_NORMAL ? 'Normal' : bmi < HEALTH.BMI_OVERWEIGHT ? 'Overweight' : 'Obese';
  const bmr = gender === 'female'
    ? 10 * weight + 6.25 * height - 5 * age - HEALTH.FEMALE_BMR_CONSTANT
    : 10 * weight + 6.25 * height - 5 * age + HEALTH.MALE_BMR_CONSTANT;
  const tdee = bmr * activity;

  return (
    <div style={{ maxWidth: UI.MAX_WIDTH_MD }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Field label="Height (cm)"><input style={inputStyle} type="number" value={height} onChange={e => setHeight(validate.isPositiveNumber(e.target.value) ? parseFloat(e.target.value) : height)} /></Field>
        <Field label="Weight (kg)"><input style={inputStyle} type="number" value={weight} onChange={e => setWeight(validate.isPositiveNumber(e.target.value) ? parseFloat(e.target.value) : weight)} /></Field>
      </div>
      <div style={{ marginTop: 18, fontSize: 30, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.gold }}>{bmi.toFixed(1)}</div>
      <div style={{ fontSize: 14, color: COLORS.hint }}>{category}</div>
      {config.bmr && (
        <div style={{ marginTop: 18, borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <Field label="Age"><input style={inputStyle} type="number" value={age} onChange={e => setAge(validate.isNonNegNumber(e.target.value) ? parseFloat(e.target.value) : age)} /></Field>
            <Field label="Gender">
              <select style={inputStyle} value={gender} onChange={e => setGender(e.target.value)}>
                <option value="female">Female</option><option value="male">Male</option>
              </select>
            </Field>
          </div>
          <Field label="Activity level">
            <select style={inputStyle} value={activity} onChange={e => setActivity(parseFloat(e.target.value))}>
              <option value={1.2}>Sedentary</option>
              <option value={1.375}>Light exercise</option>
              <option value={1.55}>Moderate exercise</option>
              <option value={1.725}>Heavy exercise</option>
            </select>
          </Field>
          <div style={{ marginTop: 12, fontSize: 14, color: COLORS.hint }}>Estimated calories/day</div>
          <div style={{ fontSize: 22, fontFamily: 'IBM Plex Mono, monospace', color: COLORS.teal }}>{Math.round(tdee)}</div>
        </div>
      )}
    </div>
  );
}
