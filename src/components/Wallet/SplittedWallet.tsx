import {
  AccountInfo,
  BeaconEvent,
  DAppClient,
  getDAppClientInstance,
  NetworkType,
} from "@tezos-x/octez.connect-sdk"
import Config from "../../Config"
import { useEffect, useMemo } from "react"
import { Button, Card, Row, Col } from "react-bootstrap"
import UserInfo from "../Faucet/UserInfo"
import { getBalance } from "../../lib/Utils"
import { Network, TestnetContext, UserContext } from "../../lib/Types"

function SplittedWallet({
  user,
  testnetContext,
  network,
}: {
  user: UserContext
  testnetContext: TestnetContext
  network: Network
}) {
  /**
   * Set user address and balances on wallet connection
   */
  const setup = async (userAddress: string): Promise<void> => {
    user.setUserAddress(userAddress)
    user.setUserBalance(await getBalance(network.rpcUrl, userAddress))
  }

  const walletNetworkType =
    NetworkType[
      (network?.networkType || network?.name)?.toUpperCase() as keyof typeof NetworkType
    ] ?? NetworkType.CUSTOM

  // One client for the page. The faucet only needs the connected account's
  // address, which may be a tz1-tz4 or a tza (stateful) account.
  const client: DAppClient = useMemo(
    () =>
      getDAppClientInstance({
        name: Config.application.name,
        network: {
          type: walletNetworkType,
          name: network.name,
          rpcUrl: network.rpcUrl,
        },
      }),
    []
  )

  const connectWallet = async (): Promise<void> => {
    if (!network.networkType) {
      console.error("No network defined.")
      return
    }

    try {
      await client.requestPermissions()
    } catch (err: any) {
      console.log("Could not connect to wallet:\n", err.message)
    }
  }

  useEffect(() => {
    ;(async () => {
      testnetContext.setWallet(client)

      await client.subscribeToEvent(
        BeaconEvent.ACTIVE_ACCOUNT_SET,
        async (account: AccountInfo) => {
          if (account) await setup(account.address)
        }
      )

      const activeAccount = await client.getActiveAccount()
      if (activeAccount) await setup(activeAccount.address)
    })()
  }, [])

  const disconnectWallet = async (): Promise<void> => {
    user.setUserAddress("")
    user.setUserBalance(0)

    try {
      await client.disconnect()
    } catch (err: any) {
      console.log("Could not disconnect from wallet:\n", err.message)
    }

    window.location.reload()
  }

  return (
    <Card>
      <Card.Header>My wallet</Card.Header>
      <Card.Body>
        {user.userAddress ? (
          <Row className="d-flex gy-2 flex-wrap align-items-center">
            <Col>
              <UserInfo user={user} displayBalance={false} />
            </Col>

            <Col>
              <Button variant="outline-danger" onClick={disconnectWallet}>
                Disconnect
              </Button>
            </Col>
          </Row>
        ) : (
          <Button variant="outline-primary" onClick={connectWallet}>
            Connect wallet
          </Button>
        )}
      </Card.Body>
    </Card>
  )
}

export default SplittedWallet
