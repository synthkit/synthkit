import { Key } from "@/components/synthkit/key"
import { Case } from "@/components/synthkit/case"

/* A numeric keypad on sculpt caps. Enter takes the one landmark colour. */
export function Keypad() {
  return (
    <Case cols={4} rows={5} aria-label="Keypad">
      <Key at="1,1" profile="sculpt" legend="num" />
      <Key at="2,1" profile="sculpt" legend="/" />
      <Key at="3,1" profile="sculpt" legend="*" />
      <Key at="4,1" profile="sculpt" legend="−" />
      <Key at="1,2" profile="sculpt" legend="7" />
      <Key at="2,2" profile="sculpt" legend="8" />
      <Key at="3,2" profile="sculpt" legend="9" />
      <Key at="4,2" span="1x2" profile="sculpt" legend="+" />
      <Key at="1,3" profile="sculpt" legend="4" />
      <Key at="2,3" profile="sculpt" legend="5" />
      <Key at="3,3" profile="sculpt" legend="6" />
      <Key at="1,4" profile="sculpt" legend="1" />
      <Key at="2,4" profile="sculpt" legend="2" />
      <Key at="3,4" profile="sculpt" legend="3" />
      <Key at="4,4" span="1x2" profile="sculpt" legend="enter" color="brick" />
      <Key at="1,5" span="2x1" profile="sculpt" legend="0" />
      <Key at="3,5" profile="sculpt" legend="." />
    </Case>
  )
}
