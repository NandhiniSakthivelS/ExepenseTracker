export { incomeService } from './incomeService';
export { expenseService } from './expenseService';
export { analyticsService } from './analyticsService';
export { authService } from './authService';
// Add this to your index.js or main App.js
// Fix for font loading and layout issues
document.addEventListener('DOMContentLoaded', function() {
  // Force reflow to fix initial layout
  document.body.style.display = 'none';
  setTimeout(() => {
    document.body.style.display = '';
  }, 10);
  
  // Add loading class
  document.body.classList.add('loading');
  setTimeout(() => {
    document.body.classList.remove('loading');
  }, 500);
});