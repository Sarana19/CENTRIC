import { useMutation } from "@tanstack/react-query"
import { placeOrder } from "../api/checkout.api"

export const usePlaceOrder = () => useMutation({ mutationFn: placeOrder })