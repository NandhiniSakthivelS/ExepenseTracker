// ChartWrapper.jsx
import React from 'react';

const ChartWrapper = ({ children, fallback = null }) => {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
  }, [children]);

  if (hasError) {
    return fallback || <div className="chart-error">Chart failed to load</div>;
  }

  try {
    return React.Children.map(children, child => 
      React.cloneElement(child, {
        onError: () => setHasError(true)
      })
    );
  } catch (error) {
    console.error('Chart rendering error:', error);
    return fallback || <div className="chart-error">Chart failed to load</div>;
  }
};

export default ChartWrapper;