export interface ResponseGenericApi<T> {
  data: T;
  success: boolean;
  error : string;
  message : string;
}