import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/layouts/SiteLayout';

const Home = lazy(() => import('@/pages/HomePage'));
const Shop = lazy(() => import('@/pages/ShopPage'));
const Collection = lazy(() => import('@/pages/CollectionPage'));
const Product = lazy(() => import('@/pages/ProductPage'));
const Cart = lazy(() => import('@/pages/CartPage'));
const Wishlist = lazy(() => import('@/pages/WishlistPage'));
const Checkout = lazy(() => import('@/pages/CheckoutPage'));
const Journal = lazy(() => import('@/pages/JournalPage'));
const Article = lazy(() => import('@/pages/ArticlePage'));
const About = lazy(() => import('@/pages/AboutPage'));
const Contact = lazy(() => import('@/pages/ContactPage'));
const NotFound = lazy(() => import('@/pages/NotFoundPage'));
const Login = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const Register = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const Forgot = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const FAQ = lazy(() => import('@/pages/StaticPages').then((m) => ({ default: m.FAQPage })));
const Shipping = lazy(() => import('@/pages/StaticPages').then((m) => ({ default: m.ShippingPage })));
const Returns = lazy(() => import('@/pages/StaticPages').then((m) => ({ default: m.ReturnsPage })));
const Privacy = lazy(() => import('@/pages/StaticPages').then((m) => ({ default: m.PrivacyPage })));
const Terms = lazy(() => import('@/pages/StaticPages').then((m) => ({ default: m.TermsPage })));
const AccountLayout = lazy(() => import('@/pages/account/AccountPages').then((m) => ({ default: m.AccountLayout })));
const Overview = lazy(() => import('@/pages/account/AccountPages').then((m) => ({ default: m.Overview })));
const Profile = lazy(() => import('@/pages/account/AccountPages').then((m) => ({ default: m.Profile })));
const Orders = lazy(() => import('@/pages/account/AccountPages').then((m) => ({ default: m.Orders })));
const Addresses = lazy(() => import('@/pages/account/AccountPages').then((m) => ({ default: m.Addresses })));

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="collections/:slug" element={<Collection />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="journal" element={<Journal />} />
        <Route path="journal/:slug" element={<Article />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<Forgot />} />
        <Route path="account" element={<AccountLayout />}>
          <Route index element={<Overview />} />
          <Route path="profile" element={<Profile />} />
          <Route path="orders" element={<Orders />} />
          <Route path="addresses" element={<Addresses />} />
        </Route>
        <Route path="faq" element={<FAQ />} />
        <Route path="shipping" element={<Shipping />} />
        <Route path="returns" element={<Returns />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
