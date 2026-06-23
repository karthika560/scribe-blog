import React, { useState, useEffect, useCallback } from 'react';

let _showToast = null;

export function useToast() {
  return { toast: _showToast };
}

export default function Toast() {
  const [state, setState] = useState({ msg: '', type: 'success', visible: false });

  const show = useCallback((msg, type = 'success') => {
    setState({ msg, type, visible: true });
    setTimeout(() => setState(s => ({ ...s, visible: false })), 2500);
  }, []);

  useEffect(() => { _showToast = show; }, [show]);

  return (
    <div className={`toast${state.visible ? ' show' : ''}${state.type === 'error' ? ' error' : ''}`}>
      {state.msg}
    </div>
  );
}
