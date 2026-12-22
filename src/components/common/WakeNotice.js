import React, { useEffect, useState } from 'react';

export default function WakeNotice() {
  const [waking, setWaking] = useState(false);
  useEffect(() => {
    const onChange = (e) => setWaking(e.detail);
    window.addEventListener('server-waking', onChange);
    return () => window.removeEventListener('server-waking', onChange);
  }, []);

  return (
    <div role="status">
      {waking && (
        <div className="wake">
          <span className="spinner" />
          <span><b>Waking up the server</b>This can take a minute or two after a quiet spell. The page will carry on by itself.</span>
        </div>
      )}
    </div>
  );
}
