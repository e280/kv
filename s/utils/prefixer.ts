
import {consts} from "../consts.js"
import {KvScan, Options, Scan} from "../types.js"
import {prefixEnd} from "./prefix-end.js"

const {divisor, delimiter} = consts

export class Prefixer {
	#prefix: string
	#end: string | undefined

	constructor(options: Options) {
		const {scopes} = options
		this.#prefix = scopes.join(divisor) + delimiter
		this.#end = prefixEnd(this.#prefix)
	}

	prefix = (key: string) => {
		return this.#prefix + key
	}

	unprefix = (fullkey: string) => {
		return fullkey.slice(this.#prefix.length)
	}

	scan = (scan: KvScan): Scan => {
		const {after, end, limit, reverse} = scan
		if (after !== undefined && scan.start !== undefined)
			throw new Error("scan cannot specify both start and after")

		// Appending NUL gives the next key in lexicographic order.
		const start = after === undefined ? scan.start : after + "\0"

		return {
			start: this.#prefix + (start ?? ""),
			end: end === undefined
				? this.#end
				: this.#prefix + end,
			limit,
			reverse,
		}
	}
}

