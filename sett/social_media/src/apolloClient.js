import {
  ApolloClient,
  InMemoryCache,
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
// Use the correct ESM export for apollo-upload-client v18+
import { createUploadLink } from "apollo-upload-client";
import { GetRawTokenFromCookie } from "./components/getToken/GetToken";

const uploadLink = createUploadLink({
  uri: "http://localhost:5000/graphql", // ✅ your backend GraphQL URL
  credentials: "include", // ✅ if you're using cookies
});

// Attach Authorization header from cookie token for every request
const authLink = setContext((_, { headers }) => {
  try {
    const token = GetRawTokenFromCookie();
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : headers?.authorization || "",
      },
    };
  } catch {
    return { headers };
  }
});

const client = new ApolloClient({
  link: authLink.concat(uploadLink),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});
export default client;



// // src/apolloClient.js
// import { ApolloClient, InMemoryCache } from "@apollo/client";

// const client = new ApolloClient({
//   uri: "http://localhost:5000/graphql",
//   credentials: "include", // for sending cookies with every request
//   cache: new InMemoryCache(),
// });

// export default client;
