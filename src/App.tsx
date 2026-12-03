import { StyleProvider } from "@ant-design/cssinjs";
import { ConfigProvider, theme } from "antd";
import LandingPage from "./components/LandingPage";

function App() {
  return (
    <StyleProvider layer>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#52c41a",
            colorBgLayout: "#FEF9ED",
            colorWarningText: "#52c41a",
          },
          algorithm: theme.defaultAlgorithm,
        }}
      >
        <LandingPage />
      </ConfigProvider>
    </StyleProvider>
  );
}

export default App;
