import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import CategoryList from './pages/CategoryList.jsx';
import RecipeView from './pages/RecipeView.jsx';
import RecipeEditor from './pages/RecipeEditor.jsx';
import Settings from './pages/Settings.jsx';

/** Opening a recipe should start at the top of it, not wherever the list was. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/c/:category" element={<CategoryList />} />
        <Route path="/c/:category/new" element={<RecipeEditor mode="new" />} />
        <Route path="/r/:id" element={<RecipeView />} />
        <Route path="/r/:id/edit" element={<RecipeEditor mode="edit" />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
