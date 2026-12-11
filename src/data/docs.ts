export const docGroups = ["Start", "Protocol", "Build"] as const;

export type DocGroup = (typeof docGroups)[number];

const HOOK = "0x397cCd29dD6dDAeb1572CF1aE0a2Cd2B9819c8cc";
const FACTORY = "0x9107F0C94291b5014b4856A1D9661509A8Fb8f88";
const ORACLE = "0x34379042e32b55fBCA6a9502560148f8cA62d59d";
const NFT = "0xba01D14001c51D44AB63199A89F712F5F3F6f760";
const FEE = "0x785fAA8D709D7CaAD63d5FbDB750D4a22600d30d";
const POOL_MANAGER = "0x498581fF718922c3f8e6A244956aF099B2652b2b";
const B20_FACTORY = "0xB20f000000000000000000000000000000000000";
const AUCTIONEER = "0xE105d00b8E13Cb7f33Ea22cA2c2320f40A0E2c63";

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; id: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "callout"; tone: "note" | "warn"; title: string; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "addresses"; rows: { name: string; address: string; note: string }[] };

export interface DocPage {
  slug: string;
  group: DocGroup;
  title: string;
  description: string;
  blocks: DocBlock[];
}

export interface DocHit {
  slug: string;
  title: string;
  hint: string;
  hash: string;
}

function code(text: string) {
  const lines = text.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const indent = lines
    .filter((line) => line.trim().length > 0)
    .reduce((min, line) => Math.min(min, line.match(/^ */)?.[0].length ?? 0), 80);
  return lines.map((line) => line.slice(indent)).join("\n");
}

export const hashRedirects: Record<string, string> = {
  overview: "introduction",
  hook: "hook",
  vault: "vault",
  oracle: "oracle",
  openindex: "create-an-index",
  auctions: "auctions",
  networks: "addresses",
};

export const docs: DocPage[] = [
  {
    slug: "introduction",
    group: "Start",
    title: "Introduction",
    description:
      "openFunds is one Uniswap v4 hook used as the market for many funds. openIndex is the fund type deployed on it: a weighted book, a reserve sleeve, and a share token that mints and burns at net asset value.",
    blocks: [
      {
        type: "h2",
        id: "the-market",
        text: "The market",
      },
      {
        type: "p",
        text: "Each fund is one pool. One side is the reserve token. The other side is that fund's share token. The hook does not price along the concentrated-liquidity curve. A buy of reserve mints shares. A sell burns shares and pays reserve out of the vault.",
      },
      {
        type: "p",
        text: "The pool fee is 0 and the tick spacing is 60. Those two values are required. Adding liquidity reverts. A real curve would price off `sqrtPriceX96` and break net asset value. The pool is initialized at a 1:1 sqrt price only so the pool can exist.",
      },
      {
        type: "h2",
        id: "one-vault-one-oracle",
        text: "One vault, one oracle",
      },
      {
        type: "p",
        text: "The hook stores a vault address per pool and nothing else about the fund. Quote, mint, burn, and auction behavior live on the vault. The vault asks its own oracle for prices.",
      },
      {
        type: "p",
        text: "openIndex is the vault the factory deploys. Constituent weights are basis points. Together with the reserve ratio they sum to 100%. The reserve is the sleeve the vault trades against. The share token is a Base B20. The vault mints it on the way in and burns it on the way out.",
      },
      {
        type: "h2",
        id: "what-is-live",
        text: "What is live",
      },
      {
        type: "p",
        text: "This deployment is Base mainnet, chain id 8453. The hook, the openIndex factory, the manager NFT, and the oracle for index id 0 are deployed. Ethereum and Robinhood are not part of this deployment.",
      },
      {
        type: "p",
        text: "To launch a fund you create an index through the factory. A different vault can implement the same hook interface, but `registerFund` only accepts the factory stored on the hook. That factory is this openIndex factory. There is no second registration path.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Protocol fee",
        text: "The hook was constructed with a protocol fee of 0. The fee and the fee recipient have no setter. A swap does not pay a protocol fee.",
      },
    ],
  },
  {
    slug: "addresses",
    group: "Start",
    title: "Addresses",
    description: "Base mainnet, chain id 8453. These are the contracts a builder calls. The hook was constructed with the factory address before that contract existed.",
    blocks: [
      {
        type: "h2",
        id: "openfunds",
        text: "openFunds",
      },
      {
        type: "addresses",
        rows: [
          {
            name: "Hook",
            address: HOOK,
            note: "The market. One vault address per pool.",
          },
          {
            name: "Factory",
            address: FACTORY,
            note: "openIndex factory. Predicted from nonce 3 and written into the hook.",
          },
          {
            name: "Index oracle",
            address: ORACLE,
            note: "Prices index id 0 only. Later funds deploy their own oracle.",
          },
          {
            name: "Manager NFT",
            address: NFT,
            note: "Index Management Token. Token id is the index id.",
          },
          {
            name: "Fee recipient",
            address: FEE,
            note: "Set in the hook constructor. The rate is 0 and cannot be changed.",
          },
        ],
      },
      {
        type: "h2",
        id: "base-contracts",
        text: "Base contracts the factory uses",
      },
      {
        type: "addresses",
        rows: [
          {
            name: "PoolManager",
            address: POOL_MANAGER,
            note: "Uniswap v4 PoolManager on Base.",
          },
          {
            name: "B20 factory",
            address: B20_FACTORY,
            note: "Mints the fund token. Decimals are 18.",
          },
          {
            name: "Dutch Cow auctioneer",
            address: AUCTIONEER,
            note: "Stored on the factory and passed into every index vault.",
          },
        ],
      },
      {
        type: "h2",
        id: "how-they-fit",
        text: "How they fit",
      },
      {
        type: "ul",
        items: [
          "`hook.factory()` is the openIndex factory. `registerFund` reverts for every other caller.",
          "The factory reads `nextIndexId`, mints the manager NFT, deploys a B20 and a vault, registers the pool, then initializes it.",
          "`factory.indexTokens(indexId)` is the share token. The vault address is `hook.fundVaults(poolId)`.",
          "The deployed oracle was constructed with nft id 0. `createIndex` uses `config.indexOracle`, not the oracle argument on the factory constructor. That argument is unused.",
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Confirm the factory pointer",
        text: "Before you build against this, read `factory()` on the hook. It should be the factory address above. The hook cannot point that field at a different contract later.",
      },
    ],
  },
  {
    slug: "hook",
    group: "Protocol",
    title: "Hook",
    description:
      "fundHook is a Uniswap v4 hook. It quotes and settles every swap itself. The vault for that pool does the fund math.",
    blocks: [
      {
        type: "h2",
        id: "state",
        text: "State",
      },
      {
        type: "p",
        text: "`fundVaults(poolId)` is the only fund state on the hook. The pool id is the id of the pool key: reserve and share token sorted by address, fee 0, tick spacing 60, hooks set to this hook.",
      },
      {
        type: "p",
        text: "The constructor stored the factory, the protocol fee, and the fee recipient. The fee is 0. None of the three has a setter.",
      },
      {
        type: "h2",
        id: "buys-and-sells",
        text: "Buys and sells",
      },
      {
        type: "p",
        text: "Swaps are exact input. `amountSpecified >= 0` reverts `exactOutputUnsupported`. The input currency has to be the reserve or the share token. Anything else reverts `InvalidInput`.",
      },
      {
        type: "p",
        text: "A buy takes reserve onto the vault and calls `_buy`. The vault mints shares to the PoolManager and the hook settles them. A sell takes share tokens onto the vault and calls `_sell`. The vault burns those shares and transfers reserve to the PoolManager, and the hook settles that reserve.",
      },
      {
        type: "p",
        text: "`beforeSwap` returns a delta that cancels the curve and reports the output the hook already settled. The third return value is 0, so the pool fee stays 0. `afterSwap` returns 0. Returning the output again would charge the swapper twice. `afterSwap` is where the reserve band runs.",
      },
      {
        type: "h2",
        id: "liquidity",
        text: "Liquidity",
      },
      {
        type: "p",
        text: "`beforeAddLiquidity` reverts. Do not add liquidity, and do not build a position against the pool. The hook is the market. The sqrt price is not the share price.",
      },
      {
        type: "h2",
        id: "registration",
        text: "Registration",
      },
      {
        type: "p",
        text: "`registerFund(PoolKey key, address fundVault)` writes the vault for that pool. The caller must be the factory. A second registration for the same pool reverts `alreadyRegistered`. `beforeInitialize` is off, so a pool can be initialized by anyone, but swaps against an unregistered pool have no vault.",
      },
    ],
  },
  {
    slug: "vault",
    group: "Protocol",
    title: "Vault and pricing",
    description:
      "The index vault holds the reserve and the constituents. Share math uses assets under management, not the pool curve.",
    blocks: [
      {
        type: "h2",
        id: "aum",
        text: "Assets under management",
      },
      {
        type: "p",
        text: "AUM is value, not a token count. It is the sum of `constituentBalance * constituentPrice` plus `reserveBalance * reservePrice`, in one numeraire. Prices are value per raw token. Share supply and swap `amountIn` are raw token amounts.",
      },
      {
        type: "p",
        text: "The quoters and `_buy` and `_sell` are `onlyHook`. The hook is the only caller.",
      },
      {
        type: "h2",
        id: "quotes",
        text: "Quotes",
      },
      {
        type: "p",
        text: "The first buy is quoted while supply is still 0. The quote runs before reserve arrives, so do not use AUM in that branch.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          // supply == 0
          tokensOut = mulDiv(amountIn, reservePrice, 1e18);

          // supply > 0
          tokensOut = mulDiv(mulDiv(amountIn, reservePrice, 1), supply, AUM);

          // sell
          tokensOut = mulDiv(amountIn, AUM, supply) / reservePrice;
        `),
      },
      {
        type: "p",
        text: "A later buy is `amountIn * reservePrice * supply / AUM`. Dividing by AUM before multiplying by supply rounds a normal deposit to 0, and the quoter reverts `ZERO_SHARES`. The sell is the inverse. It also reverts `impactTooHigh` when the reserve out is larger than the reserve sitting on the vault.",
      },
      {
        type: "p",
        text: "The `1e18` in the first buy is only the starting price per share. After that mint, `AUM / supply` is `1e18`. Later buys do not divide by `1e18` again.",
      },
      {
        type: "h2",
        id: "inflation-lock",
        text: "Inflation lock",
      },
      {
        type: "p",
        text: "On the first buy, after the quote, `_buy` mints `minimumLiquidity` shares to `address(1)`, then mints the quoted shares to the PoolManager. The dead mint is not burned. B20 reverts on `address(0)`. `minimumLiquidity` is a raw share count. `1000` is the intended value. Do not scale it by `1e18`. `createIndex` rejects 0.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "updateConfig does not re-check",
        text: "The manager NFT holder can call `updateConfig` with a new FundConfig. That call writes the struct as passed. It does not run `checkConfig`. A bad write can break the next quote.",
      },
    ],
  },
  {
    slug: "oracle",
    group: "Protocol",
    title: "Oracle",
    description:
      "Each index has its own IndexOracle. Prices come from Chainlink and are scaled to a raw-token price so the reserve and the constituents share one unit.",
    blocks: [
      {
        type: "h2",
        id: "scale",
        text: "Price scale",
      },
      {
        type: "p",
        text: "A Chainlink feed quotes one whole token, usually with 8 decimals. The oracle multiplies the answer up to 36 decimals, then divides by `10 ** tokenDecimals`. An 18-decimal token keeps 18 digits instead of rounding to the nearest dollar. AUM and `reservePrice` are both in that scale. The share formulas cancel it.",
      },
      {
        type: "p",
        text: "The quote requires `answer > 0` and `block.timestamp - updatedAt <= minUpdatedAt`. `minUpdatedAt` is a maximum age in seconds, not a timestamp. `tokenDecimals` is read from the token. The value you pass into `_trackToken` is not stored.",
      },
      {
        type: "h2",
        id: "index-zero",
        text: "The deployed oracle is index 0",
      },
      {
        type: "p",
        text: `The oracle at \`${ORACLE}\` was constructed with the hook, the manager NFT, and nft id 0. It prices index id 0 only. The factory constructor takes an oracle address and never stores it.`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "One oracle per index id",
        text: "Pass the id-0 oracle as `indexOracle` only when `factory.nextIndexId()` is 0 and that oracle already prices every token in the book. Any other id needs a new IndexOracle deployed with `nftId` equal to that id.",
      },
      {
        type: "h2",
        id: "register-feeds",
        text: "Register feeds before createIndex",
      },
      {
        type: "p",
        text: "`createIndex` calls `_priceBook` on `config.indexOracle` before it mints the manager NFT. Every constituent and the reserve need a registered feed, and every price has to come back above 0. A missing token reverts inside the oracle. A zero price reverts `badOracle`.",
      },
      {
        type: "p",
        text: "`onlyManager` is the oracle's deployer, or the owner of that nft id. `ownerOf` reverts until the NFT exists, so the deployer is the only caller who can register feeds before `createIndex`. After the mint, the NFT holder is also a manager. The deployer keeps access if the NFT is transferred.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          IndexOracle oracle = new IndexOracle(
              ${HOOK},
              IERC721(${NFT}),
              factory.nextIndexId()
          );

          oracle._trackToken(
              token,
              IndexOracle.Route.CHAINLINK,
              feed,
              IndexOracle.RouteProperties({ minUpdatedAt: 7 days, tokenDecimals: 0 })
          );
        `),
      },
      {
        type: "p",
        text: "`Route` has a single value, `CHAINLINK`. Register the reserve with the same call. The id-0 oracle was registered with a 7 day max age. A new oracle chooses its own.",
      },
    ],
  },
  {
    slug: "auctions",
    group: "Protocol",
    title: "Auctions",
    description:
      "When the reserve leaves a band around its target, the vault places a Dutch auction on CoW. The hook does not run a second auction contract.",
    blocks: [
      {
        type: "h2",
        id: "the-band",
        text: "The band",
      },
      {
        type: "p",
        text: "The target reserve, in reserve tokens, is `reserveRatioBps * AUM / 10_000 / reservePrice`. The half-width of the band is `maxDeviationBps * targetReserve / 10_000`. Inside the band, including the endpoints, the vault does nothing.",
      },
      {
        type: "p",
        text: "The check runs in `afterSwap`, after the swap has settled. The reserve that just arrived is already in the balance. One balance cannot be both over the band and under it, so a burp and a refill do not both run.",
      },
      {
        type: "h2",
        id: "burp-and-refill",
        text: "Burp and refill",
      },
      {
        type: "p",
        text: "`_burp` runs when the vault holds too much reserve. It sells reserve and buys the constituents that are underweight. `_refill` runs when the vault holds too little reserve. It sells surplus constituents and buys reserve.",
      },
      {
        type: "p",
        text: "Both place orders on the Dutch Cow auctioneer stored on the vault. That address is the factory's auctioneer, not a field you can retarget per order. `auctionOppBPS` is the opening markup, in basis points, above the oracle price. Dutch Cow decays `maxAmount` from there.",
      },
      {
        type: "p",
        text: "A constituent whose gap is smaller than `minConstituentDeviationBps` of its current balance is treated as dust and skipped. A constituent with a zero balance is not dust. That buy is kept.",
      },
      {
        type: "h2",
        id: "bounds",
        text: "Bounds createIndex enforces",
      },
      {
        type: "ul",
        items: [
          "`auctionSlippageBps` is from 51 to 9998.",
          "`auctionValidFor` is at least 25 blocks. It is a `uint16`, so the maximum is 65535.",
          "`reserveRatioBps` is from 1_000 to 9_999. Constituent weights sum to `10_000 - reserveRatioBps`.",
          "`maxDeviationBps` is greater than 0 and less than 10_000.",
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Where the orders go",
        text: `Every vault is constructed with the auctioneer at \`${AUCTIONEER}\`. \`routeProvider\` on FundConfig has to be non-zero, and setting it to that same auctioneer is the right value, but the vault does not read \`routeProvider\` when it places an order.`,
      },
    ],
  },
  {
    slug: "manager-nft",
    group: "Protocol",
    title: "Manager NFT",
    description:
      "One NFT per index. The holder is the manager. Transfer the NFT to transfer management. The collection is Index Management Token, symbol IMT.",
    blocks: [
      {
        type: "h2",
        id: "mint",
        text: "Mint",
      },
      {
        type: "p",
        text: "`createIndex` calls `mintManager` with the caller, the new index id, and the fund name. The token id is the index id. The stored name is the fund name followed by \" Management\". Only the factory can mint, and the factory on the NFT was set once. A second `setFactory` reverts.",
      },
      {
        type: "h2",
        id: "what-the-holder-can-do",
        text: "What the holder can do",
      },
      {
        type: "ul",
        items: [
          "Call `setMetadata(indexId, title, image)`. `tokenURI` builds a base64 JSON document. `name` is the management name, `image` is the image you set, and the attributes are Title and Index token. The index token address is read from the factory at call time.",
          "Call `updateConfig` on the vault. See the warning on Vault and pricing. The call is not validated.",
          "Register or clear feeds on that index's oracle, together with the oracle deployer.",
        ],
      },
      {
        type: "h2",
        id: "transfer",
        text: "Transfer",
      },
      {
        type: "p",
        text: "The vault's manager check is `ownerOf(fundId)`. Transferring the NFT transfers management. A multisig or a treasury should hold the NFT in its own contract. The protocol does not split the role.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Quotes in metadata",
        text: "A quote or a backslash in the fund name, the title, or the image breaks the JSON in `tokenURI` only. It does not break the fund.",
      },
    ],
  },
  {
    slug: "create-an-index",
    group: "Build",
    title: "Create an index",
    description:
      "Deploy an oracle for the next index id, register a feed for every token, then call createIndex on the factory. You receive the manager NFT and a B20 share token.",
    blocks: [
      {
        type: "h2",
        id: "order",
        text: "Order of calls",
      },
      {
        type: "ul",
        items: [
          "Read `nextIndexId()` on the factory.",
          "Deploy `IndexOracle` with the hook, the manager NFT, and that id. Skip this only when the id is 0 and you are using the oracle already deployed for id 0.",
          "From that oracle's deployer, `_trackToken` every constituent and the reserve. The feeds have to answer before the next step.",
          "Call `createIndex`. It checks the config, mints the NFT to you, deploys the B20 and the vault, registers the pool on the hook, grants mint and burn to the vault, renounces admin on the token, and initializes the pool.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "The factory oracle argument is unused",
        text: "The fund prices from `config.indexOracle`. Point that field at the oracle you just deployed. Do not assume the oracle passed into the factory constructor is the one your fund will use.",
      },
      {
        type: "h2",
        id: "fund-config",
        text: "FundConfig",
      },
      {
        type: "p",
        text: "`minimumLiquidity` of 1000 is the intended lock. The auction numbers below are a valid example, not a required setting. Replace the constituent tokens with addresses your oracle already prices. Weights in this example sum to 8_000 because the reserve ratio is 2_000.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          FundConfig memory config = FundConfig({
              constituents: constituents,
              reserveToken: reserve,
              minimumLiquidity: 1000,
              maxDeviationBps: 200,
              reserveRatioBps: 2000,
              fee: 0,
              tickSpacing: 60,
              indexOracle: address(oracle),
              auctionOppBPS: 100,
              auctionSlippageBps: 100,
              auctionValidFor: 12000,
              minConstituentDeviationBps: 25,
              registered: false,
              routeProvider: ${AUCTIONEER},
              fundName: "Harbor Index",
              fundSymbol: "HRBR"
          });

          factory.checkConfig(abi.encode(config));
          factory.createIndex(config);
        `),
      },
      {
        type: "p",
        text: "`checkConfig` returns true or reverts. Call it before `createIndex` if you want the revert without a deploy. `registered` is stored and is not checked. Leave it false.",
      },
      {
        type: "h2",
        id: "checks",
        text: "What checkConfig rejects",
      },
      {
        type: "ul",
        items: [
          "Fewer than 3 constituents, an empty name, a zero token, or a weight of 0 or 10_000.",
          "Weights that do not sum to `10_000 - reserveRatioBps`.",
          "A reserve ratio below 1_000 or of 10_000 or more.",
          "An empty fund name, a name of 64 bytes or more, or a symbol shorter than 3 or longer than 4.",
          "`fee` other than 0, or `tickSpacing` other than 60.",
          "Slippage outside 51 to 9998, or `auctionValidFor` below 25.",
          "A zero reserve, a zero oracle, a zero `routeProvider`, or a zero `minimumLiquidity`.",
          "An oracle that cannot price every constituent and the reserve.",
        ],
      },
      {
        type: "h2",
        id: "what-you-get",
        text: "What you get back",
      },
      {
        type: "p",
        text: "`createIndex` returns `OpenIndex { token, indexId }`. The same token is stored at `indexTokens(indexId)`. The manager NFT is token id `indexId`, held by the caller. The share token is a B20 with 18 decimals. The vault holds mint and burn. The factory is no longer admin.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          using PoolIdLibrary for PoolKey;

          PoolKey memory key = PoolKey({
              currency0: Currency.wrap(reserve < token ? reserve : token),
              currency1: Currency.wrap(reserve < token ? token : reserve),
              fee: 0,
              tickSpacing: 60,
              hooks: IHooks(${HOOK})
          });

          address vault = fundHook(${HOOK}).fundVaults(key.toId());
        `),
      },
    ],
  },
  {
    slug: "swap",
    group: "Build",
    title: "Swap",
    description:
      "Swap through the Uniswap v4 PoolManager against the fund's pool key. There is no router in this deployment. The input has to be settled onto the PoolManager before the swap, because the hook takes it.",
    blocks: [
      {
        type: "h2",
        id: "pool-key",
        text: "Pool key",
      },
      {
        type: "p",
        text: "Sort the reserve and the share token by address. Fee is 0. Tick spacing is 60. Hooks is the fund hook. The pool was initialized at `SQRT_PRICE_1_1`. Do not read that sqrt price as the share price. The quote comes from the vault.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          (Currency c0, Currency c1) = reserve < indexToken
              ? (Currency.wrap(reserve), Currency.wrap(indexToken))
              : (Currency.wrap(indexToken), Currency.wrap(reserve));

          PoolKey memory key = PoolKey({
              currency0: c0,
              currency1: c1,
              fee: 0,
              tickSpacing: 60,
              hooks: IHooks(${HOOK})
          });
        `),
      },
      {
        type: "h2",
        id: "exact-input",
        text: "Exact input",
      },
      {
        type: "p",
        text: "`amountSpecified` is negative. A positive value reverts `exactOutputUnsupported`. A buy spends reserve and receives shares. A sell spends shares and receives reserve. `zeroForOne` is true when the input is `currency0`.",
      },
      {
        type: "p",
        text: "The hook takes the input from the PoolManager. Inside an `unlock` callback, sync the input currency, transfer the tokens to the PoolManager, and settle. Then call `swap`. Take the positive delta of the output currency back to the payer.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          manager.sync(input);
          IERC20(Currency.unwrap(input)).transferFrom(payer, address(manager), amountIn);
          manager.settle();

          BalanceDelta delta = manager.swap(
              key,
              IPoolManager.SwapParams({
                  zeroForOne: input == key.currency0,
                  amountSpecified: -int256(amountIn),
                  sqrtPriceLimitX96: input == key.currency0
                      ? MIN_SQRT_PRICE + 1
                      : MAX_SQRT_PRICE - 1
              }),
              ""
          );
        `),
      },
      {
        type: "callout",
        tone: "note",
        title: "No router address",
        text: "This deployment does not include a swap router. The IndexSwapRouter in the protocol repo is a local-fork helper. Call the PoolManager with the pool key above.",
      },
      {
        type: "h2",
        id: "do-not",
        text: "What not to call",
      },
      {
        type: "ul",
        items: [
          "Do not add or remove liquidity. `beforeAddLiquidity` reverts.",
          "Do not request exact output.",
          "Do not price the trade from `sqrtPriceX96` or from a quoter that reads the curve. The hook replaces the curve output.",
          "A sell that asks for more reserve than the vault holds reverts `impactTooHigh`.",
        ],
      },
    ],
  },
  {
    slug: "custom-vaults",
    group: "Build",
    title: "Custom vaults",
    description:
      "The hook does not know which fund type it is talking to. It calls FundVault. Today the only caller allowed to register a vault is the openIndex factory.",
    blocks: [
      {
        type: "h2",
        id: "the-interface",
        text: "The interface the hook calls",
      },
      {
        type: "p",
        text: "`FundVault` is declared at the top of the index vault. These are the methods the hook calls. A different quote, mint, or auction belongs inside an implementation of these methods, not in a second callback shape.",
      },
      {
        type: "code",
        lang: "solidity",
        code: code(`
          interface FundVault {
              function _reserveToken() external view returns (address);
              function _buyQuoter(uint256 amountIn) external returns (uint256 tokensOut, uint256 AUM, fundBook memory book);
              function _sellQuoter(uint256 amountIn) external returns (uint256 tokensOut, uint256 AUM, fundBook memory book);
              function _buy(uint256 tokensOut) external;
              function _sell(uint256 tokensIn, uint256 reserveOut) external;
              function _quoteReserveBand(uint256 AUM, uint256 reservePrice) external view returns (ReserveBand memory band, uint256 targetReserve);
              function _burp(uint256 amount, uint256 AUM, fundBook memory book) external;
              function _refill(uint256 amount, uint256 AUM, fundBook memory book) external;
          }
        `),
      },
      {
        type: "p",
        text: "`_buyQuoter` and `_sellQuoter` both return the output amount, the AUM, and the book the hook keeps for the band check. `_buy` mints. `_sell` burns the share amount and transfers the reserve amount to the PoolManager. `_reserveToken` tells the hook which currency is the reserve.",
      },
      {
        type: "h2",
        id: "the-gate",
        text: "The gate",
      },
      {
        type: "p",
        text: "`registerFund` reverts `notFactory` unless `msg.sender` is the factory stored on the hook. That address was set in the constructor to the openIndex factory. There is no function to change it, and there is no plugin registry.",
      },
      {
        type: "p",
        text: "The reference vault in the protocol repo is an outline. It is not deployed, and deploying a copy does not put it on the hook. Until the hook accepts another factory, the way to launch a fund is `createIndex`.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Build an index first",
        text: "Use Create an index for a fund you can deploy today. Come back to this page when you are designing a vault the factory would register later.",
      },
    ],
  },
];

export function getDoc(slug: string | undefined) {
  if (!slug) return undefined;
  return docs.find((page) => page.slug === slug);
}

function blockText(block: DocBlock) {
  switch (block.type) {
    case "p":
    case "h2":
    case "h3":
      return block.text;
    case "ul":
      return block.items.join(" ");
    case "callout":
      return `${block.title} ${block.text}`;
    case "code":
      return block.code;
    case "addresses":
      return block.rows.map((row) => `${row.name} ${row.address} ${row.note}`).join(" ");
  }
}

export function searchDocs(query: string): DocHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const ranked: { hit: DocHit; score: number; order: number }[] = [];

  docs.forEach((page, order) => {
    if (page.title.toLowerCase().includes(q)) {
      ranked.push({
        hit: { slug: page.slug, title: page.title, hint: page.group, hash: "" },
        score: 0,
        order,
      });
    }
    if (page.description.toLowerCase().includes(q)) {
      ranked.push({
        hit: { slug: page.slug, title: page.title, hint: page.group, hash: "" },
        score: 1,
        order,
      });
    }

    let heading = "";
    let headingId = "";
    for (const block of page.blocks) {
      if (block.type === "h2" || block.type === "h3") {
        heading = block.text;
        headingId = block.id;
        if (block.text.toLowerCase().includes(q)) {
          ranked.push({
            hit: { slug: page.slug, title: block.text, hint: page.title, hash: block.id },
            score: 1,
            order,
          });
        }
        continue;
      }
      if (blockText(block).toLowerCase().includes(q)) {
        ranked.push({
          hit: {
            slug: page.slug,
            title: heading || page.title,
            hint: heading ? page.title : page.group,
            hash: headingId,
          },
          score: 2,
          order,
        });
      }
    }
  });

  ranked.sort((a, b) => a.score - b.score || a.order - b.order);

  const seen = new Set<string>();
  const hits: DocHit[] = [];
  for (const row of ranked) {
    const key = `${row.hit.slug}#${row.hit.hash}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push(row.hit);
    if (hits.length === 4) break;
  }
  return hits;
}
