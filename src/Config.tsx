import { NetworkType } from "@tezos-x/octez.connect-sdk"
import { ConfigType } from "./lib/Types"

const Config: ConfigType = await fetch("/config.json").then((c) => c.json())

const networkKeys = Object.keys(NetworkType) as [keyof typeof NetworkType]

let configNetwork = Config.network.name
if (!configNetwork || configNetwork.trim() === "") {
  throw new Error(
    `config.json is missing the network.name property. Please set network.name to one of: ${networkKeys
      .map((x) => `"${NetworkType[x].toLowerCase()}"`)
      .join(", ")}`
  )
}

configNetwork = configNetwork.toLowerCase()

Config.network.networkType = undefined
Config.application.isBeaconWallet = false

const network = networkKeys.find(
  (x) => NetworkType[x].toLowerCase() === configNetwork
)
if (!network) {
  console.warn(
    `Unknown network.name "${Config.network.name}" in config.json; not a built-in octez.connect network. Falling back to a custom network using rpcUrl ${Config.network.rpcUrl}.`
  )
}

Config.network.networkType = network ? NetworkType[network] : NetworkType.CUSTOM
Config.application.isBeaconWallet = !!Config.network.networkType
Config.application.disableChallenges =
  Config.application.disableChallenges === true

export default Config
