import { validateKeyHash, ValidationResult } from "@taquito/utils"
import bs58check from "bs58check"


export const minifyTezosAddress = (address: string): string => {
  if (address)
    return `${address.substring(0, 4)}...${address.substring(
      address.length - 4,
      address.length
    )}`
  return address
}

const splitNumber = (x: number) =>
  x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")

export const roundBalance = (balance: number): number =>
  Math.trunc(balance / 10000) / 100

export const toBalance = (balance: number): string => {
  let roundedBalance = roundBalance(balance)
  return splitNumber(roundedBalance)
}

export const getMainData = (data: string): string =>
  data.split("").reverse().join("")

export const getPlainData = (data: string): string =>
  Buffer.from(data, "base64").toString("utf8")

export const autoSelectInputText = (e: React.SyntheticEvent) => {
  const el = e.target as HTMLInputElement
  el.focus()
  el.select()
}

// The Base58 prefix of a tza (stateful) account address, from protocol
// Vienna: "tza" followed by a 20-byte account hash. Taquito does not know it
// yet, so a tza address is checked here and every other one by Taquito.
const TZA_PREFIX = new Uint8Array([6, 161, 241])
const TZA_PAYLOAD_LENGTH = 20

const isTzaAddress = (value: string): boolean => {
  if (!value.startsWith("tza")) return false
  const bytes = bs58check.decodeUnsafe(value)
  return (
    bytes !== undefined &&
    bytes.length === TZA_PREFIX.length + TZA_PAYLOAD_LENGTH &&
    TZA_PREFIX.every((b, i) => bytes[i] === b)
  )
}

// Whether the faucet can send to an address: a user account, either a public
// key hash (tz1 to tz4) or a tza account.
export const isValidRecipient = (value: string): boolean =>
  validateKeyHash(value) === ValidationResult.VALID || isTzaAddress(value)

// The balance of an account, in mutez, read straight from the node. Taquito's
// own balance calls refuse tza addresses, which it does not know yet.
export const getBalance = async (
  rpcUrl: string,
  address: string
): Promise<number> => {
  const url = `${rpcUrl.replace(/\/+$/, "")}/chains/main/blocks/head/context/contracts/${encodeURIComponent(address)}/balance`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Could not read the balance of ${address}`)
  return Number(await response.json())
}
