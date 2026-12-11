import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { IndexProvider } from "./chain/IndexState";
import { WalletProvider } from "./components/Wallet";
import { CreateFund } from "./pages/CreateFund";
import { Docs } from "./pages/Docs";
import { Funds } from "./pages/Funds";
import { Home } from "./pages/Home";
import { Indexes } from "./pages/Indexes";
import { ProductPage } from "./pages/Product";
import { Trade } from "./pages/Trade";

export default function App() {
  return (
    <WalletProvider>
      <IndexProvider>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/funds" element={<Funds />} />
          <Route path="/funds/new" element={<CreateFund />} />
          <Route path="/funds/:slug" element={<ProductPage />} />
          <Route path="/indexes" element={<Indexes />} />
          <Route path="/indexes/:slug" element={<ProductPage />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/trade/:slug" element={<Trade />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
      </IndexProvider>
    </WalletProvider>
  );
}
